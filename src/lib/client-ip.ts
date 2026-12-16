import "server-only";
import { createHmac } from "node:crypto";
import { headers } from "next/headers";
import { serverSecret } from "./env";

/**
 * A keyed, daily-rotating hash of the client IP, used only as a rate-limit key.
 * The raw IP is never stored, and hashes can't be linked across days.
 * Trusts x-forwarded-for / x-real-ip as set by the hosting platform's proxy.
 */
export async function ipKey(): Promise<string> {
  const h = await headers();
  const ip = (h.get("x-real-ip") ?? h.get("x-forwarded-for")?.split(",")[0] ?? "unknown").trim();
  const secret = serverSecret("IP_HASH_SECRET", 32) ?? "dev-only-ip-hash-secret-not-for-production";
  const day = new Date().toISOString().slice(0, 10);
  return createHmac("sha256", secret).update(`${day}|${ip}`).digest("base64url").slice(0, 22);
}
