# Progress

## Phase 1: Foundation and visual prototype ✅ (2026-12-16)
**Built**
- Next.js 16 / React 19 / TS strict / Tailwind 4 scaffold; repo `justinmbarbara/greekleak`.
- Brand: serif wordmark (Source Serif 4), off-white/charcoal/muted red tokens, automatic dark mode.
- Pages: home, school directory + search, school board (trending/latest/top with 24h/7d/30d/all, categories, search, pagination), post page (nested replies capped at 4 indents, best/new/old, share, report links), new-post form, fraternity + sorority rankings with methodology, report page, about/rules/privacy/terms/contact drafts, 404, robots.txt, sitemap.
- Data access layer (`src/lib/data`) with the final function signatures, backed by DEV ONLY fixtures; refuses to run on fixtures in production.
- Zod validation for posts, comments, votes and query strings; server actions validate but do not store yet.
- Ad slot component: off by default, labeled placeholders in dev.

**Tested** (all run, all passing)
- `npm run typecheck`, `npm run lint`, `npm run build`.
- 16 Vitest unit tests (ranking math, vote transitions, validation, query parsing).
- 10 Playwright e2e tests (5 flows × mobile Pixel 7 + desktop 1440).
- Screenshots at 320/375/390/430/768/1440 px, light + dark; zero horizontal overflow on all key pages.

**Not done / limitations**
- Votes are local UI state only and reset on refresh. Posting/replying/reporting don't persist.
- Organization names are placeholders; real IU chapter list must be verified before launch.
- Unknown-school pages return HTTP 200 with `noindex` (streaming); revisit in Phase 2.
- No Lighthouse/Core Web Vitals measurement yet.

## Phase 2: Database and core interactions ✅ (2026-12-16)
**Built**
- 4 migrations: all tables from the spec (schools, orgs, categories, posts, comments, 3 vote tables, sessions, reports, moderation log, admins, ad campaigns/stats, settings), FKs, checks, indexes (board latest/top, GIN full-text, vote/session), RLS + privilege lockdown.
- SQL functions: `cast_vote`, `create_post`, `create_comment`, `create_report`, `touch_session`.
- Signed anonymous session cookie (proxy on GET; writes require it).
- Data layer on Postgres: schools, boards (trending/latest/top + windows, category, full-text search, pagination), posts, threaded comments, rankings (Wilson, excluded votes ignored), viewer's own votes.
- Server actions for posting, replying (nested), voting (optimistic UI, server totals win) and reporting, with per-session rate limits.
- Seed: reference data; DEV fixtures (moved to `scripts/seed-data`) with synthetic sessions so counters equal vote rows.

**Tested** (all run, all passing)
- typecheck, lint, production build.
- 34 Vitest tests: 19 unit + 15 database (concurrent duplicate votes, 100-session concurrency, random toggling, comment/org votes, invalid input, duplicate/concurrent post replays, reply replay, locked posts, cross-post parents, DB length limits, one report per session, anon/authenticated denied on tables and functions, RLS on every table). Found and fixed a real bug: report uniqueness ignored NULLs.
- 16 Playwright tests (mobile + desktop): browse, sort, search, rankings, create post, XSS-as-text, vote/change/remove persisting across refresh, reply, nested reply, report, validation, cookie-less write refused.

**Limitations**
- Offset pagination (fine to ~10k posts/board); move to keyset if boards get huge.
- Trending ranks the newest 1,000 posts per board.
- Unknown-school pages return HTTP 200 + noindex (streaming).
- Search uses Postgres English full text; very short/stopword-only queries match nothing.
- One vote per browser session, not per person.

## Phase 3: Security ✅ (2026-12-16)
**Built**
- Turnstile: invisible-first widget; server verification with action/hostname checks, timeout, fail-closed when deployed; own single-use token store; risk-based challenge for votes (ranking votes always; others after 10 unverified votes) with inline challenge UI.
- Distributed limits (`src/lib/rate-limit.ts`): Upstash sliding windows per session and per daily-rotating keyed IP hash, in-memory fallback; search rate limiting.
- Security headers + CSP, 64 KB action body cap, no X-Powered-By, private no-store on board pages.
- Retention: `purge_expired_data()` (token hashes 1h, session links 30d, idle vote-less sessions 180d).
- Env: secrets required (fail closed) when `APP_ENV` is staging/production.

**Tested** (all run, all passing): typecheck, lint, build; 42 Vitest (unit + DB, incl. Turnstile replay/action mismatch/outage/fail-closed and limiter windows); 22 Playwright (incl. headers + cookie flags, burst posting blocked, cross-session replay blocked).

**Limitations / not verified here**
- Real Turnstile widget and Upstash were not exercised end to end: this dev container can't reach Cloudflare or Upstash. Verify on staging with Cloudflare test keys first, then real keys.
- CSP allows inline scripts (PPR trade-off).
- IP keys trust the host's `x-real-ip`/`x-forwarded-for`; correct on Vercel, re-check on other hosts.
- No ML/behavioral bot scoring; coordinated humans on many browsers can still brigade (mitigated by limits, Wilson ranking, vote exclusion tooling in Phase 4).

## Phase 4: Administration and advertising ✅ (2026-12-16)
**Built**
- Admin auth built in (decision: no Supabase Auth dependency; testable locally): scrypt + mandatory TOTP, encrypted TOTP secrets, lockout, IP login limit, DB sessions, `npm run admin:create`.
- Dashboard: overview stats (aggregate only), grouped report queue (remove / dismiss / restrict author), content search with remove/restore/lock/no-ads/restrict, reply moderation, suspicious ranking-vote review with the logged exclusion rule, schools & orgs management (owner), ads switch + direct campaigns with impressions/clicks (owner), moderation log.
- Public: removed posts 404, removed replies show "[removed by moderators]", vote buttons work before JS loads (form fallback).
- Ads: off by default; direct sponsor ads; AdSense component + CSP + ads.txt gated on env; per-post ad suppression; click dedupe.
- Policy drafts updated (privacy: cookies, retention, ads; terms: appeals, ads). `docs/LEGAL_REVIEW.md` lists 11 issues for a lawyer.

**Tested** (all run, all passing): typecheck, lint, build; Vitest unit + DB suite; Playwright 27 passing + 5 admin tests skipped on mobile by design (forged admin cookie, wrong/replayed TOTP, report → remove → 404 → restore → log, moderator can't manage ads/directory, sponsored ad labeled and fully removed when switched off).

**Limitations**
- AdSense not exercised (needs approval). Impression counts are server-side renders (include bots); fine for "basic aggregate".
- No admin password-change UI: rerun `admin:create` to rotate (it also revokes sessions).
- Admin pages are functional, not polished.

## Next: Phase 5: Testing and production preparation
1. Accessibility pass (axe), keyboard walk-through, contrast check in dark mode.
2. Lighthouse / Core Web Vitals on a production build.
3. Dependency audit, data-retention review, backups/restore runbook.
4. Staging deploy (needs Justin's accounts: GitHub→Vercel, Supabase, Cloudflare Turnstile, Upstash).
