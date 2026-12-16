# Security model (living document)

Status legend: ✅ in place · 🟡 partial · ⏳ planned (phase)

## Threats and controls
| Threat | Control | Status |
|---|---|---|
| XSS via user text | Plain-text rendering through React escaping; no `dangerouslySetInnerHTML`; control/bidi chars stripped | ✅ |
| Malformed input | Zod on every server action and query string | ✅ |
| Forged scores | Client sends only -1/0/1; server computes totals in SQL | ✅ |
| Duplicate votes | PK `(target_id, session_id)` + atomic upsert in one transaction | ✅ tested (50 concurrent duplicates → 1) |
| Concurrent vote races | Advisory lock per (target, session) + delta update in one transaction | ✅ tested (100 sessions, random toggling) |
| Automated posting/voting | Turnstile verified server-side (action + optional hostname check, 5s timeout, fail closed) on every post and reply; votes are risk-based: ranking votes always, post/reply votes after 10 from an unverified session. Passing marks the session verified for 24h. | ✅ tested (mocked Cloudflare) |
| Burst / flooding | Postgres per-session limits (5 posts/h, 30 replies/h, 120 votes/10 min, 20 reports/h) + Upstash sliding windows per session (bursts) and per keyed IP hash (generous: 30 posts/h, 150 replies/h, 800 votes/10 min, so a shared campus network isn't punished) + search limits. In-memory fallback when Redis is unset or down. | ✅ (Upstash path untested here: no network access to Upstash) |
| Replay | Duplicate post (same board, 24h) and reply (same session, 24h) rejected in SQL; Turnstile tokens single-use via our own `claim_challenge_token` (Cloudflare's check is eventually consistent) | ✅ tested |
| CSRF | Server actions check Origin vs Host (Next built-in); cookies `SameSite=Lax`; action bodies capped at 64 KB | ✅ |
| Session forgery | Signed (HMAC-SHA256) `HttpOnly; Secure; SameSite=Lax` cookie with expiry; minted on GET only; writes without it refused | ✅ tested |
| Unauthorized DB access | RLS on all tables, no policies; privileges revoked from Supabase public roles | ✅ tested |
| Headers | CSP (`default-src 'self'`, scripts only self + Turnstile, `object-src 'none'`, `frame-ancestors 'none'`, `form-action 'self'`), HSTS, nosniff, Referrer-Policy, Permissions-Policy, COOP, no `X-Powered-By`. **Trade-off:** `script-src` keeps `'unsafe-inline'` because nonce CSP is incompatible with Partial Prerendering; React escaping is the primary XSS control. | ✅ tested |
| Admin takeover | Supabase Auth email + TOTP MFA required; admin routes behind role check on every request; all actions logged | ⏳ P4 |
| Hidden vote manipulation | No admin UI or API edits vote totals; exclusions only by documented automated rules, logged | policy ✅ |
| Fixture data in prod | Seed script refuses `--fixtures` when `APP_ENV=production`; fixture rows flagged `is_fixture` | ✅ |
| Scraping / expensive reads | Search rate-limited per session and IP; offset pages capped; trending bounded to newest 1,000 posts | ✅ |
| Indexing of private pages | `robots.txt` blocks everything outside production; admin/report/new pages `noindex` | ✅ |

## Privacy-preserving abuse signals (implemented retention)
| Data | Where | Purpose | Retention |
|---|---|---|---|
| Random session id | Signed cookie; `anon_sessions` | One vote per session, per-session limits, moderator restrictions | Cookie 180 days. Row deleted after 180 days inactive unless it holds votes (votes must stay unique). |
| Session ↔ post/reply/report link | `session_id` columns | Rate limits, duplicate checks, restricting abusers | Nulled after 30 days by `purge_expired_data()` |
| `verified_at` | `anon_sessions` | Skip repeat bot checks for 24h | Overwritten; deleted with the session |
| Keyed IP hash (HMAC, rotates daily) | Redis only | Rate limits | Redis TTL = limit window (≤ 1h). Never in Postgres. |
| Turnstile token SHA-256 | `challenge_tokens` | Single-use enforcement | 1 hour |
| Content hash | `posts`/`comments` | Duplicate detection | Lives with the content |
No raw IPs in our database. No device fingerprinting. Schedule `select purge_expired_data();` hourly (see DEPLOYMENT.md). Not stored: user agents, referrers, precise timestamps beyond row creation.

## Known limitations (say these out loud)
- One vote per *session*, not per person. Clearing cookies or using many browsers gives more votes; layered limits make it costly, not impossible.
- Hosting/CDN providers log IPs. Valid legal process can compel disclosure of what we or they hold.
- Turnstile sends browser signals to Cloudflare.

## Testing policy
Security tests run only against local, dev and staging environments owned by this project.
