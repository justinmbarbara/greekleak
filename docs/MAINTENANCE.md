# Maintenance and recovery runbook

## Routine
| When | Task |
|---|---|
| Daily | Admin → Reports: clear the queue. Admin → Votes: check highlighted rows. |
| Weekly | Admin → Log: skim for anything unexpected. Check Supabase and Vercel usage against free-tier limits. |
| Monthly | `npm outdated` and `npm audit`; update patch/minor versions on a branch, run all tests, deploy to staging first. Rotate `IP_HASH_SECRET` if you like (only resets rate-limit counters). |
| Each semester | Re-verify every organization in Admin → Schools & orgs (chapters close, get suspended, or recolonize). |

## Backups
- **Supabase free tier** keeps daily backups for a short window and you can't download them on the free plan. Don't rely on that alone.
- **Do this:** a weekly logical dump you control:
  ```bash
  pg_dump "$DATABASE_URL_DIRECT" --no-owner --format=custom --file=greekleak-$(date +%F).dump
  ```
  Use the *direct* (port 5432) connection string, not the pooler. Store dumps encrypted (e.g. a private cloud drive folder), keep ~8 weeks. Dumps contain session ids and content; treat them as sensitive.
- When revenue allows, upgrade to Supabase Pro for point-in-time recovery.

## Restore (test this once before launch)
1. Create a new empty Supabase project (or local `createdb greekleak_restore`).
2. `pg_restore --no-owner --dbname="$NEW_DATABASE_URL" greekleak-YYYY-MM-DD.dump`
3. `npm run db:migrate` against it (applies anything newer than the dump; already-applied files are skipped).
4. Point `DATABASE_URL` at it in the host, redeploy, run `npm run test:e2e` with `E2E_BASE_URL` set to staging.

## Incidents
- **Spam wave:** Admin → Content, remove + "Restrict author". If it's many sessions, temporarily lower limits in `src/lib/rate-limit.ts` and redeploy; make sure Turnstile keys are set.
- **Ranking brigade:** Admin → Votes → "Exclude unverified (24h)" on the affected org, with a reason. It's logged and reversible.
- **Legal request / threat:** don't delete evidence; remove the content from public view (it stays in the DB), note it in the log, and contact a lawyer (see LEGAL_REVIEW.md). If there's an imminent threat to life, contact law enforcement.
- **Leaked secret:** rotate it in the host; `SESSION_SECRET` rotation logs everyone out of their vote sessions (votes stay, but people can vote again from a new session); `ADMIN_ENCRYPTION_KEY` rotation requires re-running `admin:create` for each admin.

## Retention job
`select purge_expired_data();` hourly via pg_cron (see DEPLOYMENT.md). Check it runs: `select * from cron.job_run_details order by start_time desc limit 5;`
