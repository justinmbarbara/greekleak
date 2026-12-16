// Creates (or resets) an administrator with a random password and a new
// authenticator (TOTP) secret. Prints both ONCE. There is no sign-up page.
// Usage: node --env-file=.env.local scripts/create-admin.mts you@example.com [owner|moderator]
import postgres from "postgres";
import { randomBytes } from "node:crypto";
import { encryptSecret, hashPassword, newTotpSecret, otpauthUri } from "../src/lib/admin/crypto.ts";

const [email, role = "owner"] = process.argv.slice(2);
if (!email || !email.includes("@") || !["owner", "moderator"].includes(role)) {
  console.error("Usage: scripts/create-admin.mts <email> [owner|moderator]");
  process.exit(1);
}
const key = process.env.ADMIN_ENCRYPTION_KEY ?? (process.env.APP_ENV === "production" || process.env.APP_ENV === "staging" ? null : Buffer.alloc(32, 7).toString("base64"));
if (!key) throw new Error("ADMIN_ENCRYPTION_KEY is required when deployed.");
const url = process.env.DATABASE_URL;
if (!url) throw new Error("DATABASE_URL is not set");

const password = randomBytes(18).toString("base64url");
const totp = newTotpSecret();
const sql = postgres(url, { max: 1, onnotice: () => {} });
await sql`insert into admin_users (email, role, password_hash, totp_secret_enc)
          values (${email.toLowerCase()}, ${role}, ${await hashPassword(password)}, ${encryptSecret(totp, key)})
          on conflict (email) do update set role = excluded.role, password_hash = excluded.password_hash,
            totp_secret_enc = excluded.totp_secret_enc, totp_last_step = 0, failed_attempts = 0, locked_until = null, active = true`;
await sql`delete from admin_sessions where admin_id = (select id from admin_users where email = ${email.toLowerCase()})`;
await sql.end();
console.log(`\nAdmin ready: ${email} (${role})`);
console.log(`Password (shown once, store it in a password manager): ${password}`);
console.log(`Authenticator secret: ${totp}`);
console.log(`Or add via URI: ${otpauthUri(email, totp)}\n`);
