# The Greek Leak: Claude Code instructions

@AGENTS.md

Anonymous, account-free discussion boards for Greek life, one board per university. Launch school: Indiana University Bloomington. Read `docs/PROGRESS.md` first to see where work stands.

## Non-negotiables
- No accounts, usernames, emails or phone numbers for the public. Only admins sign in (password + TOTP).
- Never claim absolute anonymity. Never seed production with fake discussions or fake engagement.
- All writes go through validated server code (Zod). Clients never send scores; the server computes them.
- Secrets live in env vars read only in `server-only` modules. Never prefix a secret with `NEXT_PUBLIC_`.
- Admins can never edit organic vote totals or rankings. Every admin action is logged.
- No paid resources, domains or public deploys without Justin's explicit approval.

## Stack
Next.js 16 App Router (Cache Components ON: wrap request-time reads in `<Suspense>` or `loading.tsx`; `proxy.ts` replaces middleware), React 19, TypeScript strict, Tailwind v4 (CSS-first tokens in `src/app/globals.css`), Zod 4, Postgres via Supabase (Phase 2), Turnstile + Upstash rate limits, Vitest, Playwright.

## Layout
- `src/app/` routes. Public board: `/schools/[school]`, post: `/schools/[school]/posts/[id]`, rankings: `/schools/[school]/fraternities|sororities`.
- `src/components/` reusable UI. Client components only where interaction needs it (votes, forms).
- `src/lib/data/` the only place that reads content. Writes: `src/app/actions.ts` → SQL functions in `supabase/migrations`.
- `src/lib/session*.ts` signed anonymous cookie (issued in `src/proxy.ts` on GET only).
- `scripts/` migrate, seed, create-admin. `scripts/seed-data/fixtures.mts` is DEV ONLY fictional content.
- `src/app/admin/` + `src/lib/admin/`: built-in admin auth (password + TOTP). Every admin page/action calls `requireAdmin()` itself.
- `src/lib/ads.ts`, `src/components/ad-slot.tsx`: ads off by default (admin switch in `app_settings`).
- `src/lib/ranking.ts` scoring math (Wilson lower bound, trending decay). Unit tested.
- `docs/` spec, architecture, security, deployment, progress.

## Database rules
- New schema = new migration file (never edit an applied one). End every migration that adds a table with `select secure_public_tables();`.
- Counters (upvotes, downvotes, comment_count) change only inside SQL functions, in the same transaction as the vote/comment row.
- `npm run test:db` rebuilds `TEST_DATABASE_URL` (local only) and runs concurrency + authorization tests.

## Conventions
- Server Components by default; keep client JS small.
- Render user text as plain text only (React escaping). Never `dangerouslySetInnerHTML` user content.
- Design system in `docs/DESIGN.md`: Geist, warm off-white / charcoal, raspberry accent (`--accent`), separate dark palette, shared `btn`/`field`/`chip`/`action` utilities, icons only from `src/components/icons.tsx`. No hard-coded colors, gradients or serif type.
- Run `npm run typecheck && npm run lint && npm run test:db && npm run build` (and `npm run test:e2e` against a seeded DB) before reporting work done.
- Update `docs/PROGRESS.md` at the end of every milestone.
