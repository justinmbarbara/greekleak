import { describe, expect, it } from "vitest";
import {
  base32Decode,
  base32Encode,
  decryptSecret,
  encryptSecret,
  hashPassword,
  newTotpSecret,
  totpAt,
  verifyPassword,
  verifyTotp,
} from "@/lib/admin/crypto";

describe("password hashing", () => {
  it("verifies the right password only", async () => {
    const h = await hashPassword("correct horse battery staple");
    expect(await verifyPassword("correct horse battery staple", h)).toBe(true);
    expect(await verifyPassword("wrong", h)).toBe(false);
    expect(await verifyPassword("anything", null)).toBe(false);
  });
});

describe("TOTP", () => {
  // RFC 6238 Appendix B (SHA1), secret "12345678901234567890": T=59 -> 94287082 (last 6 digits 287082)
  const secret = base32Encode(Buffer.from("12345678901234567890"));
  it("matches the RFC 6238 test vector", () => {
    expect(secret).toBe("GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ");
    expect(totpAt(secret, Math.floor(59 / 30))).toBe("287082");
    expect(totpAt(secret, Math.floor(1111111109 / 30))).toBe("081804");
  });
  it("accepts ±1 step drift and rejects others", () => {
    const s = newTotpSecret();
    const now = 1_700_000_000_000;
    const step = Math.floor(now / 30_000);
    expect(verifyTotp(s, totpAt(s, step), now)).toBe(step);
    expect(verifyTotp(s, totpAt(s, step - 1), now)).toBe(step - 1);
    expect(verifyTotp(s, totpAt(s, step - 3), now)).toBeNull();
    expect(verifyTotp(s, "abc123", now)).toBeNull();
  });
  it("round-trips base32", () => {
    const b = Buffer.from([0, 1, 2, 250, 255]);
    expect(base32Decode(base32Encode(b))).toEqual(b);
  });
});

describe("secret encryption", () => {
  const key = Buffer.alloc(32, 9).toString("base64");
  it("round-trips and detects tampering", () => {
    const box = encryptSecret("JBSWY3DPEHPK3PXP", key);
    expect(decryptSecret(box, key)).toBe("JBSWY3DPEHPK3PXP");
    const parts = box.split(".");
    parts[3] = Buffer.from("tampered!").toString("base64");
    expect(() => decryptSecret(parts.join("."), key)).toThrow();
    expect(() => decryptSecret(box, Buffer.alloc(32, 1).toString("base64"))).toThrow();
  });
});
