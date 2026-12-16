import { describe, expect, it } from "vitest";
import { newSessionToken, signSession, verifySession, SESSION_MAX_AGE_S } from "@/lib/session-token";

describe("session token", () => {
  it("round-trips a fresh token", async () => {
    const t = await newSessionToken();
    expect(await verifySession(t)).toMatchObject({ id: t.split(".")[0] });
  });
  it("rejects tampered ids and signatures", async () => {
    const t = await newSessionToken();
    const [, iat, sig] = t.split(".");
    expect(await verifySession(`${crypto.randomUUID()}.${iat}.${sig}`)).toBeNull();
    expect(await verifySession(`${t.slice(0, -2)}xx`)).toBeNull();
    expect(await verifySession("garbage")).toBeNull();
    expect(await verifySession(undefined)).toBeNull();
  });
  it("rejects expired tokens", async () => {
    const old = Math.floor(Date.now() / 1000) - SESSION_MAX_AGE_S - 10;
    expect(await verifySession(await signSession(crypto.randomUUID(), old))).toBeNull();
  });
});
