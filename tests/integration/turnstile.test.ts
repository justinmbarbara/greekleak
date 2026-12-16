import { afterAll, beforeEach, describe, expect, it, vi } from "vitest";
import { verifyTurnstile } from "@/lib/turnstile";
import { db } from "@/lib/db";

const ok = (body: object) => vi.fn(async () => new Response(JSON.stringify(body))) as unknown as typeof fetch;

describe("verifyTurnstile", () => {
  beforeEach(() => {
    process.env.TURNSTILE_SECRET_KEY = "1x0000000000000000000000000000000AA";
  });
  afterAll(async () => {
    delete process.env.TURNSTILE_SECRET_KEY;
    await db().end();
  });

  it("skips only when no secret is configured outside deployment", async () => {
    delete process.env.TURNSTILE_SECRET_KEY;
    expect(await verifyTurnstile(null, "post")).toEqual({ ok: true, skipped: true });
  });

  it("fails closed when deployed without a secret", async () => {
    delete process.env.TURNSTILE_SECRET_KEY;
    process.env.APP_ENV = "production";
    await expect(verifyTurnstile("x", "post")).rejects.toThrow(/TURNSTILE_SECRET_KEY is required/);
    process.env.APP_ENV = "test";
  });

  it("requires a token", async () => {
    expect(await verifyTurnstile(null, "post", ok({ success: true }))).toMatchObject({ ok: false, reason: "missing-token" });
  });

  it("accepts a valid token once and rejects its replay", async () => {
    const token = `tok-${Math.random()}`;
    expect(await verifyTurnstile(token, "post", ok({ success: true, action: "post" }))).toEqual({ ok: true });
    expect(await verifyTurnstile(token, "post", ok({ success: true, action: "post" }))).toMatchObject({ ok: false, reason: "replayed-token" });
  });

  it("rejects a token minted for a different action", async () => {
    expect(await verifyTurnstile(`t-${Math.random()}`, "vote", ok({ success: true, action: "post" }))).toMatchObject({ ok: false, reason: "action-mismatch" });
  });

  it("rejects Cloudflare failures and network errors", async () => {
    expect(await verifyTurnstile("t", "post", ok({ success: false, "error-codes": ["timeout-or-duplicate"] }))).toMatchObject({
      ok: false,
      reason: "timeout-or-duplicate",
    });
    const boom = vi.fn(async () => {
      throw new Error("down");
    }) as unknown as typeof fetch;
    expect(await verifyTurnstile("t", "post", boom)).toMatchObject({ ok: false, reason: "verify-unavailable" });
  });
});
