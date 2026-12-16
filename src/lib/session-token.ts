// Signed anonymous session token: "<uuid>.<issuedAtSeconds>.<hmac>".
// Web Crypto only, so it runs in proxy.ts and server code alike.
// The uuid is random and carries no personal data.

export const SESSION_COOKIE = "gl_sid";
export const SESSION_MAX_AGE_S = 60 * 60 * 24 * 180; // 180 days

const enc = new TextEncoder();
let keyPromise: Promise<CryptoKey> | null = null;

function secret(): string {
  const s = process.env.SESSION_SECRET;
  if (s && s.length >= 32) return s;
  if (process.env.APP_ENV === "production" || process.env.APP_ENV === "staging") {
    throw new Error("SESSION_SECRET (32+ chars) is required outside development.");
  }
  return "dev-only-insecure-session-secret-change-me";
}

function key(): Promise<CryptoKey> {
  keyPromise ??= crypto.subtle.importKey("raw", enc.encode(secret()), { name: "HMAC", hash: "SHA-256" }, false, [
    "sign",
    "verify",
  ]);
  return keyPromise;
}

const b64url = (buf: ArrayBuffer) =>
  btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");

function fromB64url(s: string): Uint8Array<ArrayBuffer> | null {
  try {
    const bin = atob(s.replace(/-/g, "+").replace(/_/g, "/"));
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  } catch {
    return null;
  }
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;

export async function signSession(id: string, issuedAt = Math.floor(Date.now() / 1000)): Promise<string> {
  const payload = `${id}.${issuedAt}`;
  const sig = await crypto.subtle.sign("HMAC", await key(), enc.encode(payload));
  return `${payload}.${b64url(sig)}`;
}

export async function newSessionToken(): Promise<string> {
  return signSession(crypto.randomUUID());
}

export type VerifiedSession = { id: string; issuedAt: number };

export async function verifySession(token: string | undefined, now = Date.now()): Promise<VerifiedSession | null> {
  if (!token || token.length > 200) return null;
  const parts = token.split(".");
  if (parts.length !== 3) return null;
  const [id, iat, sig] = parts;
  if (!UUID.test(id) || !/^\d{1,12}$/.test(iat)) return null;
  const issuedAt = Number(iat);
  const ageS = now / 1000 - issuedAt;
  if (ageS < -300 || ageS > SESSION_MAX_AGE_S) return null;
  const sigBytes = fromB64url(sig);
  if (!sigBytes) return null;
  const ok = await crypto.subtle.verify("HMAC", await key(), sigBytes, enc.encode(`${id}.${iat}`));
  return ok ? { id, issuedAt } : null;
}

export function sessionCookieOptions() {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
    maxAge: SESSION_MAX_AGE_S,
  };
}
