# Deployment

**Do not deploy publicly until Phase 5 security checks pass and Justin approves.** Nothing here has been deployed.

## Environments
| Env | `APP_ENV` | Indexing | Data |
|---|---|---|---|
| Local | development | blocked | fixtures (Phase 1) / local Postgres |
| Staging | staging | blocked by robots.txt | separate Supabase project, test data only |
| Production | production | allowed | real data only, fixtures refused |

`APP_ENV` must be set at **build** time as well as runtime (robots.txt is generated at build).

## Planned steps (filled in as phases land)
1. Create Supabase project (free tier) → apply `supabase/migrations` → set server-only env vars in the host. *(Phase 2)*
2. Create Turnstile widget and Upstash Redis database (both free tiers). *(Phase 3)*
3. Import the GitHub repo into the host, set env vars from `.env.example`, deploy to a preview URL with `APP_ENV=staging`.
4. Run `npm run test:e2e` with `E2E_BASE_URL` pointing at staging.
5. Production: custom domain, `APP_ENV=production`, `NEXT_PUBLIC_SITE_URL`, review hosting terms for commercial use (ads), enable backups (Supabase PITR or nightly `pg_dump`).

Each account above is created by Justin; secrets go straight into the host's environment settings, never into chat or Git.
