import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { db } from "../db";
import { isDeployed } from "../env";
import { decryptSecret, verifyPassword, verifyTotp } from "./crypto";

export const ADMIN_COOKIE = "gl_admin";
const SESSION_HOURS = 12;
const MAX_FAILS = 5;
const LOCK_MINUTES = 15;

export type Admin = { id: string; email: string; role: "owner" | "moderator" };

export function encryptionKey(): string {
  const k = process.env.ADMIN_ENCRYPTION_KEY;
  if (k) return k;
  if (isDeployed()) throw new Error("ADMIN_ENCRYPTION_KEY is required when deployed.");
  return Buffer.alloc(32, 7).toString("base64"); // dev/test only
}

const sha256 = (s: string) => createHash("sha256").update(s).digest();

/** Email + password + authenticator code. Generic errors; lockout after repeated failures. */
export async function login(email: string, password: string, code: string): Promise<{ ok: true } | { ok: false; message: string }> {
  const fail = { ok: false as const, message: "Email, password or code is incorrect, or the account is locked." };
  const sql = db();
  const [a] = await sql<
    { id: string; password_hash: string | null; totp_secret_enc: string | null; totp_last_step: string; active: boolean; locked: boolean }[]
  >`select id, password_hash, totp_secret_enc, totp_last_step::text, active, coalesce(locked_until > now(), false) as locked
    from admin_users where email = ${email.toLowerCase().trim()}`;
  const pwOk = await verifyPassword(password, a?.password_hash ?? null); // constant work even if no account
  if (!a || !a.active || a.locked || !a.totp_secret_enc) return fail;

  let step: number | null = null;
  try {
    step = pwOk ? verifyTotp(decryptSecret(a.totp_secret_enc, encryptionKey()), code) : null;
  } catch {
    step = null;
  }
  if (!pwOk || step === null || step <= Number(a.totp_last_step)) {
    await sql`update admin_users set failed_attempts = failed_attempts + 1,
                locked_until = case when failed_attempts + 1 >= ${MAX_FAILS} then now() + make_interval(mins => ${LOCK_MINUTES}) else locked_until end
              where id = ${a.id}`;
    return fail;
  }

  const token = randomBytes(32).toString("base64url");
  const claimed = await sql.begin(async (tx) => {
    // Conditional update: a code can be used once, even by two simultaneous logins.
    const won = await tx`update admin_users set failed_attempts = 0, locked_until = null, totp_last_step = ${step}, last_login_at = now()
                         where id = ${a.id} and totp_last_step < ${step} returning id`;
    if (won.length === 0) return false;
    await tx`insert into admin_sessions (token_hash, admin_id, expires_at) values (${sha256(token)}, ${a.id}, now() + make_interval(hours => ${SESSION_HOURS}))`;
    await tx`insert into moderation_actions (admin_id, action, target_type, target_id) values (${a.id}, 'login', 'admin', ${a.id})`;
    await tx`delete from admin_sessions where expires_at < now()`;
    return true;
  });
  if (!claimed) return fail;
  (await cookies()).set(ADMIN_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/admin",
    maxAge: SESSION_HOURS * 3600,
  });
  return { ok: true };
}

export async function currentAdmin(): Promise<Admin | null> {
  const token = (await cookies()).get(ADMIN_COOKIE)?.value;
  if (!token || token.length > 100) return null;
  const [row] = await db()<Admin[]>`
    update admin_sessions s set last_seen_at = now()
      from admin_users a
     where s.token_hash = ${sha256(token)} and s.expires_at > now() and a.id = s.admin_id and a.active
     returning a.id, a.email, a.role`;
  return row ?? null;
}

/** Call at the top of EVERY admin page and admin server action. */
export async function requireAdmin(): Promise<Admin> {
  const a = await currentAdmin();
  if (!a) redirect("/admin/login");
  return a;
}

export async function logout() {
  const jar = await cookies();
  const token = jar.get(ADMIN_COOKIE)?.value;
  if (token) await db()`delete from admin_sessions where token_hash = ${sha256(token)}`;
  jar.delete({ name: ADMIN_COOKIE, path: "/admin" });
}
