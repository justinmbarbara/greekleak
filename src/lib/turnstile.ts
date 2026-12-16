import "server-only";
import { createHash, randomUUID } from "node:crypto";
import { db } from "./db";
import { serverSecret } from "./env";

const VERIFY_URL = "https://challenges.cloudflare.com/turnstile/v0/siteverify";

export type TurnstileResult = { ok: true; skipped?: boolean } | { ok: false; reason: string };

/** True when a Turnstile secret is configured (always true when deployed). */
export function turnstileEnabled(): boolean {
  return serverSecret("TURNSTILE_SECRET_KEY", 20) !== null;
}

/**
 * Verifies a Turnstile token server-side. Fails closed on network errors.
 * Also enforces single use ourselves, because Cloudflare's reuse detection
 * is eventually consistent.
 */
export async function verifyTurnstile(
  token: string | null | undefined,
  expectedAction: string,
  fetchImpl: typeof fetch = fetch,
): Promise<TurnstileResult> {
  const secret = serverSecret("TURNSTILE_SECRET_KEY", 20);
  if (!secret) return { ok: true, skipped: true }; // local dev/test without keys
  if (!token || token.length > 2048) return { ok: false, reason: "missing-token" };

  let data: { success?: boolean; action?: string; hostname?: string; "error-codes"?: string[] };
  try {
    const res = await fetchImpl(VERIFY_URL, {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ secret, response: token, idempotency_key: randomUUID() }),
      signal: AbortSignal.timeout(5000),
    });
    data = await res.json();
  } catch {
    return { ok: false, reason: "verify-unavailable" };
  }
  if (!data.success) return { ok: false, reason: data["error-codes"]?.join(",") || "failed" };
  // Dummy test tokens carry no action; real widgets must match.
  if (data.action && data.action !== expectedAction) return { ok: false, reason: "action-mismatch" };
  const expectedHost = process.env.TURNSTILE_EXPECTED_HOSTNAME;
  if (expectedHost && data.hostname && data.hostname !== expectedHost) return { ok: false, reason: "hostname-mismatch" };

  const hash = createHash("sha256").update(token).digest();
  const [row] = await db()<{ ok: boolean }[]>`select claim_challenge_token(${hash}) as ok`;
  if (!row?.ok) return { ok: false, reason: "replayed-token" };
  return { ok: true };
}

export async function markSessionVerified(sessionId: string) {
  await db()`update anon_sessions set verified_at = now() where id = ${sessionId}`;
}

/** Verified within the last 24 hours. */
export async function sessionIsVerified(sessionId: string): Promise<boolean> {
  const [row] = await db()<{ v: boolean }[]>`
    select coalesce(verified_at > now() - interval '24 hours', false) as v from anon_sessions where id = ${sessionId}`;
  return Boolean(row?.v);
}
