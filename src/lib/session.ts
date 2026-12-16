import "server-only";
import { cookies } from "next/headers";
import { SESSION_COOKIE, verifySession, type VerifiedSession } from "./session-token";
import { db } from "./db";

/** Reads and verifies the session cookie. Never trusts an unsigned value. */
export async function readSession(): Promise<VerifiedSession | null> {
  const jar = await cookies();
  return verifySession(jar.get(SESSION_COOKIE)?.value);
}

export type WriteSession =
  | { ok: true; id: string; ageSeconds: number }
  | { ok: false; reason: "no-session" | "restricted"; message: string };

/**
 * Required before any write. Missing cookie = the client never loaded a page
 * (typical of naive scripts), so we refuse rather than mint one here.
 */
export async function requireWriteSession(): Promise<WriteSession> {
  const s = await readSession();
  if (!s) return { ok: false, reason: "no-session", message: "Your session expired. Refresh the page and try again." };
  const [row] = await db()<{ restricted_until: Date | null }[]>`select touch_session(${s.id}) as restricted_until`;
  if (row?.restricted_until) {
    return { ok: false, reason: "restricted", message: "This browser session is temporarily restricted for abuse." };
  }
  return { ok: true, id: s.id, ageSeconds: Math.floor(Date.now() / 1000 - s.issuedAt) };
}
