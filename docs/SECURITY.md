# Security model (living document)

Status legend: ✅ in place · 🟡 partial · ⏳ planned (phase)

## Threats and controls
| Threat | Control | Status |
|---|---|---|
| XSS via user text | Plain-text rendering through React escaping; no `dangerouslySetInnerHTML`; control/bidi chars stripped | ✅ |
| Malformed input | Zod on every server action and query string | ✅ |
| Forged scores | Client sends only -1/0/1; server computes totals | ✅ schema · ⏳ P2 storage |
| Duplicate votes | PK `(target_id, session_id)` + atomic upsert in one transaction | ⏳ P2 |
| Concurrent vote races | Row-level locking inside a SQL function; counters adjusted by delta | ⏳ P2 |
| Automated posting/voting | Turnstile, server-verified, required for posts/comments, risk-based for votes | ⏳ P3 |
| Burst / flooding | Upstash sliding-window limits per session AND per keyed-IP-hash, with generous campus-friendly IP limits | ⏳ P3 |
| Replay | Turnstile tokens are single-use; action nonces; duplicate-content hash per session/school window | ⏳ P3 |
| CSRF | Server actions check Origin vs Host (Next built-in); cookies `SameSite=Lax` | 🟡 |
| Session forgery | Signed (HMAC-SHA256) `HttpOnly; Secure; SameSite=Lax` cookie with expiry | ⏳ P2 |
| Headers | CSP with nonces, HSTS, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, frame-ancestors none | ⏳ P3 |
| Admin takeover | Supabase Auth email + TOTP MFA required; admin routes behind role check on every request; all actions logged | ⏳ P4 |
| Hidden vote manipulation | No admin UI or API edits vote totals; exclusions only by documented automated rules, logged | policy ✅ |
| Fixture data in prod | Data layer throws if `APP_ENV=production` while on fixtures | ✅ |
| Indexing of private pages | `robots.txt` blocks everything outside production; admin/report/new pages `noindex` | ✅ |

## Privacy-preserving abuse signals (planned retention)
| Data | Purpose | Retention |
|---|---|---|
| Anonymous session id (random) | Vote uniqueness, rate limits | Cookie 180 days; DB row deleted 180 days after last activity |
| Keyed IP hash (HMAC with rotating secret) | Burst limits, shared-network detection | Redis TTL ≤ 24 h; on content rows ≤ 30 days then nulled |
| Coarse user-agent family | Bot heuristics | ≤ 30 days |
| Content hash | Duplicate detection | ≤ 7 days |
No raw IPs in the database. No device fingerprinting.

## Known limitations (say these out loud)
- One vote per *session*, not per person. Clearing cookies or using many browsers gives more votes; layered limits make it costly, not impossible.
- Hosting/CDN providers log IPs. Valid legal process can compel disclosure of what we or they hold.
- Turnstile sends browser signals to Cloudflare.

## Testing policy
Security tests run only against local, dev and staging environments owned by this project.
