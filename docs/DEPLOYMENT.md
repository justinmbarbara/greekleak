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
1. Supabase (free tier): create a project; copy the **transaction pooler** connection string (port 6543) into the host as `DATABASE_URL`. Run `DATABASE_URL=... npm run db:migrate` then `npm run db:seed` (no `--fixtures` outside dev/staging). Generate `SESSION_SECRET` with `openssl rand -base64 32`.
2. Cloudflare Turnstile (free): add a widget for the site's hostname(s), mode "Managed". Put the site key in `NEXT_PUBLIC_TURNSTILE_SITE_KEY` and the secret in `TURNSTILE_SECRET_KEY`. Upstash (free tier): create a Redis database; set `UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN`. Generate `IP_HASH_SECRET` with `openssl rand -base64 32`.
2b. Retention job: in Supabase SQL editor, enable `pg_cron` and run `select cron.schedule('purge-expired', '17 * * * *', 'select purge_expired_data()');`
3. Import the GitHub repo into the host, set env vars from `.env.example`, deploy to a preview URL with `APP_ENV=staging`.
4. Run `npm run test:e2e` with `E2E_BASE_URL` pointing at staging.
5. Production: custom domain, `APP_ENV=production`, `NEXT_PUBLIC_SITE_URL`, review hosting terms for commercial use (ads), enable backups (Supabase PITR or nightly `pg_dump`).

Each account above is created by Justin; secrets go straight into the host's environment settings, never into chat or Git.
