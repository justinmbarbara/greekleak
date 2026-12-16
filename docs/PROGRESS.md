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

## Next: Phase 2: Database and core interactions
1. SQL migrations (tables, constraints, indexes, RLS deny-by-default) + seed (schools, categories; fixtures only for local/test).
2. Signed anonymous session cookie.
3. Postgres-backed data layer; posts, comments, votes via SQL functions (atomic).
4. Search (Postgres full-text) and keyset pagination.
5. Concurrency + duplicate-vote tests against local Postgres.
