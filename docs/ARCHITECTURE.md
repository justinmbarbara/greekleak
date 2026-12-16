# Architecture

## Stack (versions verified on npm, Dec 2026)
| Piece | Choice | Why |
|---|---|---|
| Framework | Next.js 16.5 App Router, React 19.3 | Server rendering for SEO and low client JS; server actions for writes |
| Language | TypeScript 5.9, strict | `create-next-app` default; TS 7 not yet supported by Next |
| Styling | Tailwind CSS 4.3 | CSS-first tokens in `globals.css`, no component library |
| Validation | Zod 4 | Every server input parsed; query strings coerced to safe defaults |
| Database | Postgres (Supabase hosted) | Constraints, transactions, RLS; free tier to start |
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

## Database (Phase 2 migrations)
`schools`, `organizations`, `categories`, `posts`, `comments` (self-referencing `parent_id`), `post_votes` / `comment_votes` / `org_votes` (PK on `(target_id, session_id)`), `anon_sessions`, `reports`, `moderation_actions`, `admin_users`, `ad_campaigns`, `ad_placements`, `ad_impressions_daily`. Denormalized counters (`score`, `upvotes`, `downvotes`, `comment_count`) are updated inside the same transaction as the vote row. Key indexes: `(school_id, created_at desc)`, `(school_id, score desc, created_at desc)`, GIN full-text on posts, `(post_id, parent_id)` on comments. RLS on every table with no anon policies: the app connects with a server-only role; the public anon key gets nothing.

## Ranking math
`src/lib/ranking.ts`: Wilson lower bound, trending decay `max(score,0)+0.5·comments / (ageHours+2)^1.6`, top windows. Unit tested.

## Ads
`AdSlot` renders nothing when `ADS_MODE=off` (default). `placeholder` shows labeled reserved boxes for layout work. `live` (Phase 4) resolves a campaign per placement and school, with fixed reserved heights to avoid layout shift and a hard “Advertisement” label.
