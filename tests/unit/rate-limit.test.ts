import { describe, expect, it } from "vitest";
import { memoryLimit } from "@/lib/rate-limit";

describe("memoryLimit", () => {
  it("allows up to max in a window, then blocks with retry-after", () => {
    const rule = { max: 3, windowS: 60 };
    const key = `t:${Math.random()}`;
    const t0 = 1_000_000;
    expect([1, 2, 3].map(() => memoryLimit(key, rule, t0).success)).toEqual([true, true, true]);
    const blocked = memoryLimit(key, rule, t0 + 1000);
    expect(blocked.success).toBe(false);
    expect(blocked.retryAfterS).toBe(59);
    expect(memoryLimit(key, rule, t0 + 61_000).success).toBe(true);
  });
  it("keeps keys independent (a busy campus IP doesn't block a different session)", () => {
    const rule = { max: 1, windowS: 60 };
    expect(memoryLimit("a", rule).success).toBe(true);
    expect(memoryLimit("b", rule).success).toBe(true);
  });
});
