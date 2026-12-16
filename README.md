# The Greek Leak

Anonymous, account-free discussion boards and chapter rankings for Greek life. *No accounts. Just opinions.*

> **Status:** Phase 1 (visual prototype on fictional fixtures). Posting, votes and reports are not stored yet. See `docs/PROGRESS.md`.

## Run it locally
Requires Node.js 22+.
```bash
npm install
cp .env.example .env.local   # placeholder values only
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
| `npm run test:e2e` | Browser tests (Playwright; run `npx playwright install chromium` once, or set `PW_CHROME=/path/to/chrome`) |

## Docs
- `docs/PROJECT_SPEC.md` product spec and research notes
- `docs/ARCHITECTURE.md` stack and data flow
- `docs/SECURITY.md` threat model, retention, limitations
- `docs/DEPLOYMENT.md` how to deploy (do not deploy publicly without sign-off)
- `docs/PROGRESS.md` what's done and what's next
- `CLAUDE.md` instructions for Claude Code sessions
