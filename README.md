# The Greek Leak

Anonymous, account-free discussion boards and chapter rankings for Greek life. *No accounts. Just opinions.*

> **Status:** MVP feature-complete locally (Phases 1–4, Phase 5 local checks). Not deployed. Staging needs hosting/database/bot-check accounts. See `docs/PROGRESS.md`.

## Run it locally
Requires Node.js 22+ and PostgreSQL 15+ running locally (or a Supabase project).
```bash
npm install
cp .env.example .env.local    # placeholder values only; edit DATABASE_URL if needed
createdb greekleak && createdb greekleak_test
npm run db:migrate            # apply supabase/migrations
npm run db:seed:dev           # schools, categories + fictional DEV fixtures
npm run dev                   # http://localhost:3000
```
Open http://localhost:3000/schools/indiana-university-bloomington.

## Scripts
| Command | What it does |
|---|---|
| `npm run dev` | Dev server with hot reload |
| `npm run build && npm start` | Production build and server |
| `npm run typecheck` | Route types + TypeScript strict check |
| `npm run lint` | ESLint |
| `npm test` | Unit tests (Vitest) |
| `npm run test:db` | Unit + database tests (rebuilds `TEST_DATABASE_URL`: concurrency, duplicates, authorization) |
| `npm run db:migrate` | Apply new migrations to `DATABASE_URL` |
| `npm run db:seed` / `db:seed:dev` | Reference data only / plus DEV fixtures (wipes content) |
| `npm run test:e2e` | Browser tests (Playwright; run `npx playwright install chromium` once, or set `PW_CHROME=/path/to/chrome`) |

## Docs
- `docs/PROJECT_SPEC.md` product spec and research notes
- `docs/ARCHITECTURE.md` stack and data flow
- `docs/SECURITY.md` threat model, retention, limitations
- `docs/DEPLOYMENT.md` how to deploy (do not deploy publicly without sign-off)
- `docs/PROGRESS.md` what's done and what's next
- `docs/MAINTENANCE.md` routine tasks, backups, restore, incidents
- `docs/LEGAL_REVIEW.md` questions for a lawyer before launch
- `CLAUDE.md` instructions for Claude Code sessions
