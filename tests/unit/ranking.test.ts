import { describe, expect, it } from "vitest";
import { applyVote, trendingScore, wilsonLowerBound } from "@/lib/ranking";

describe("wilsonLowerBound", () => {
  it("is 0 with no votes", () => expect(wilsonLowerBound(0, 0)).toBe(0));
  it("penalizes small samples", () => {
    expect(wilsonLowerBound(9, 1)).toBeLessThan(wilsonLowerBound(170, 30));
  });
  it("stays within 0..1", () => {
    for (const [u, d] of [[1, 0], [0, 1], [1000, 0], [0, 1000], [5, 5]]) {
      const r = wilsonLowerBound(u, d);
      expect(r).toBeGreaterThanOrEqual(0);
      expect(r).toBeLessThanOrEqual(1);
    }
  });
});

describe("trendingScore", () => {
  const now = new Date("2026-01-01T12:00:00Z");
  it("prefers newer posts at equal score", () => {
    const fresh = trendingScore(10, 0, new Date("2026-01-01T11:00:00Z"), now);
    const old = trendingScore(10, 0, new Date("2025-12-30T11:00:00Z"), now);
    expect(fresh).toBeGreaterThan(old);
  });
  it("never rewards negative scores", () => {
    expect(trendingScore(-50, 0, now, now)).toBe(0);
  });
});

describe("applyVote", () => {
  it("handles add, change and remove", () => {
    let t = { up: 0, down: 0 };
    t = applyVote(t, 0, 1);
    expect(t).toEqual({ up: 1, down: 0 });
    t = applyVote(t, 1, -1);
    expect(t).toEqual({ up: 0, down: 1 });
    t = applyVote(t, -1, 0);
    expect(t).toEqual({ up: 0, down: 0 });
  });
  it("repeating the same vote is idempotent", () => {
    expect(applyVote({ up: 1, down: 0 }, 1, 1)).toEqual({ up: 1, down: 0 });
  });
});
