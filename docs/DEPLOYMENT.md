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
2. Cloudflare Turnstile (free): add a widget for the site's hostname(s), mode "Managed". Put the site key in `NEXT_PUBLIC_TURNSTILE_SITE_KEY` and the secret in `TURNSTILE_SECRET_KEY`. Upstash (free tier): easiest is `vercel integration add upstash/upstash-kv --meta autoUpgrade=false`, which sets `KV_REST_API_URL` / `KV_REST_API_TOKEN` on the project; setting `UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN` by hand also works. Generate `IP_HASH_SECRET` with `openssl rand -base64 32`.
2b. Retention job: in Supabase SQL editor, enable `pg_cron` and run `select cron.schedule('purge-expired', '17 * * * *', 'select purge_expired_data()');`
2c. Admin: set `ADMIN_ENCRYPTION_KEY` (`openssl rand -base64 32`) in the host AND in your local `.env.local` pointed at the production `DATABASE_URL`, then run `npm run admin:create -- you@example.com owner` from your own computer. Save the printed password in a password manager and scan the authenticator secret into an authenticator app. It's shown once.
2d. Ads stay off until you switch them on in Admin → Ads. For AdSense: apply only after launch with real content; when approved set the `NEXT_PUBLIC_ADSENSE_*` and `ADSENSE_PUBLISHER_ID` env vars, rebuild, add a Google-certified consent banner if serving EEA/UK visitors, then switch to "network".
3. Import the GitHub repo into the host, set env vars from `.env.example`, deploy to a preview URL with `APP_ENV=staging`.
4. Run `npm run test:e2e` with `E2E_BASE_URL` pointing at staging.
5. Production: custom domain, `APP_ENV=production`, `NEXT_PUBLIC_SITE_URL`, review hosting terms for commercial use (ads), enable backups (Supabase PITR or nightly `pg_dump`).

Each account above is created by Justin; secrets go straight into the host's environment settings, never into chat or Git.
