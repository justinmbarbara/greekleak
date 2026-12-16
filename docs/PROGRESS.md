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

## Next: Phase 3: Security
1. Turnstile on post/reply (always) and votes (risk-based: new session, bursts).
2. Upstash distributed limits per session + keyed IP hash; campus-friendly thresholds.
3. Security headers + CSP with nonces; review cookie/Origin handling.
4. Abuse signals with retention jobs; minimum session age for writes.
5. Load/abuse simulation tests against local env.
