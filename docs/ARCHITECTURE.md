# Architecture

## Stack (versions verified on npm, Dec 2026)
| Piece | Choice | Why |
|---|---|---|
| Framework | Next.js 16.5 App Router, React 19.3 | Server rendering for SEO and low client JS; server actions for writes |
| Language | TypeScript 5.9, strict | `create-next-app` default; TS 7 not yet supported by Next |
| Styling | Tailwind CSS 4.3 | CSS-first tokens in `globals.css`, no component library |
| Validation | Zod 4 | Every server input parsed; query strings coerced to safe defaults |
| Database | Postgres (Supabase hosted), `postgres` driver 4.x from the server | Constraints, transactions, SQL functions, RLS. We connect with the Postgres connection string instead of supabase-js so votes/posts run as single transactional SQL functions; the public anon key is never used. |
| Bot checks | Cloudflare Turnstile | Free, invisible for most users, server-verified |
| Rate limits | Upstash Redis + `@upstash/ratelimit` | Serverless-friendly, distributed, free tier |
| Tests | Vitest (unit), Playwright (e2e, mobile + desktop) | |
| Hosting | Vercel Hobby for staging; review Pro/commercial terms before monetizing | Vercel says Hobby is for non-commercial use, so running ads needs Pro or another commercially permitted host (re-check terms before launch) |

## Rendering model
Cache Components + Partial Prerendering are on (Next 16 default). Static shells (header, footer, policy pages) prerender; request-time data streams inside `<Suspense>` / `loading.tsx`. Every data function calls `connection()` first, so nothing user- or time-dependent is baked into a shared cache. Public, non-personal lists can later use `"use cache"` + `cacheLife` with tag revalidation on writes.

## Data flow
```
Server Component ──► src/lib/data/* (server-only) ──► Postgres (Phase 2) / fixtures (Phase 1, dev only)
Client form/button ─► Server Action (src/app/actions.ts)
                        1. origin check (Next built-in for actions)
                        2. Zod parse
                        3. session cookie verify (HMAC)
                        4. Turnstile verify (risk-based)
                        5. rate limit (Upstash)
                        6. duplicate-content hash check
                        7. single SQL transaction / function
                        8. revalidate affected paths/tags
```
Public types (`src/lib/data/types.ts`) never contain session ids, IP hashes or moderation details.

## Sessions
`src/proxy.ts` issues `gl_sid` = `uuid.issuedAt.HMAC-SHA256` (HttpOnly, Secure in prod, SameSite=Lax, 180 days) on GET page loads only. Server actions verify the signature, then `touch_session()` registers it and returns any moderator restriction. A POST without a valid cookie is refused.

## Database (migrations in `supabase/migrations`)
`schools`, `organizations`, `categories`, `posts`, `comments` (self-referencing `parent_id`), `post_votes` / `comment_votes` / `org_votes` (PK on `(target_id, session_id)`), `anon_sessions`, `reports`, `moderation_actions`, `admin_users`, `ad_campaigns`, `ad_placements`, `ad_impressions_daily`. Denormalized counters (`upvotes`, `downvotes`, `comment_count`; `score` is a generated column) are updated inside the same transaction as the vote row. `cast_vote()` takes a transaction-scoped advisory lock on (target, session), reads the old vote, upserts/deletes, and applies the exact delta. `create_post()` rejects the same normalized content on the same board within 24h (advisory-locked so concurrent replays can't both land). Key indexes: `(school_id, created_at desc)`, `(school_id, score desc, created_at desc)`, GIN full-text on posts, `(post_id, parent_id)` on comments. RLS on every table with no policies; `secure_public_tables()` revokes all table and function privileges from `anon`/`authenticated`. Tested.

## Ranking math
`src/lib/ranking.ts`: Wilson lower bound, trending decay `max(score,0)+0.5·comments / (ageHours+2)^1.6`, top windows. Unit tested.

## Admin
`/admin` (noindex, robots-disallowed). `src/lib/admin/` holds auth (`auth.ts`), crypto (`crypto.ts`) and admin-only queries (`data.ts`). Server actions in `src/app/admin/actions.ts` call `requireAdmin()` / owner check first, then Zod, then SQL (`admin_set_status`, `admin_restrict_author`, `admin_exclude_unverified_org_votes`, or direct updates + `moderation_actions` insert). Pages under `src/app/admin/(panel)`: Overview, Reports, Content, Votes, Schools & orgs, Ads, Log. Roles: `owner` (everything) and `moderator` (moderation only).

## Ads
`AdSlot` (server component) reads the admin switch in `app_settings` (`off` default / `direct` / `network`). Off renders nothing. Direct picks an enabled, in-date campaign for the placement (school-specific first), counts a daily impression, and links through `/api/ads/[id]/click` (deduplicated click count, 302 to https destination). Network renders an AdSense unit only when IDs are configured; CSP opens Google's domains only then; `/ads.txt` is served from `ADSENSE_PUBLISHER_ID`. Posts flagged "no ads" suppress all slots on that page. `ADS_MODE=placeholder` (dev only) shows labeled empty boxes. Every slot reserves fixed height and is labeled "Advertisement".
