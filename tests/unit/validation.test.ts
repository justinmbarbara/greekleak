import { describe, expect, it } from "vitest";
import { newCommentSchema, newPostSchema, voteSchema, LIMITS } from "@/lib/validation";
import { parseBoardQuery } from "@/lib/params";

describe("newPostSchema", () => {
  const ok = { schoolSlug: "indiana-university-bloomington", title: "A fair title", body: "Body", category: "" };
  it("accepts a valid post and drops empty category", () => {
    const r = newPostSchema.parse(ok);
    expect(r.category).toBeUndefined();
  });
  it("rejects short and long titles with clear messages", () => {
    expect(newPostSchema.safeParse({ ...ok, title: "hi" }).error?.issues[0].message).toMatch(/at least/);
    expect(newPostSchema.safeParse({ ...ok, title: "x".repeat(LIMITS.titleMax + 1) }).success).toBe(false);
  });
  it("strips control and bidi characters", () => {
    const r = newPostSchema.parse({ ...ok, title: "Hello‮\u0000 world" });
    expect(r.title).toBe("Hello world");
  });
  it("rejects whitespace-only bodies", () => {
    expect(newPostSchema.safeParse({ ...ok, body: "   \n  " }).success).toBe(false);
  });
  it("rejects a malformed school slug", () => {
    expect(newPostSchema.safeParse({ ...ok, schoolSlug: "../admin" }).success).toBe(false);
  });
});

describe("newCommentSchema", () => {
  it("rejects bad ids", () => {
    expect(newCommentSchema.safeParse({ postId: "x; drop table", body: "hi" }).success).toBe(false);
  });
});

describe("voteSchema", () => {
  it("only allows -1, 0, 1", () => {
    expect(voteSchema.safeParse({ target: "post", id: "123", value: 5 }).success).toBe(false);
    expect(voteSchema.safeParse({ target: "post", id: "abc", value: 1 }).success).toBe(false);
    expect(voteSchema.safeParse({ target: "post", id: "123", value: 1 }).success).toBe(true);
  });
});

describe("parseBoardQuery", () => {
  it("falls back to safe defaults on junk input", () => {
    expect(parseBoardQuery({ sort: "evil", t: "forever", page: "-4" })).toMatchObject({ sort: "trending", t: "week", page: 1 });
  });
  it("caps search length", () => {
    expect(parseBoardQuery({ q: "x".repeat(500) }).q).toBeUndefined();
  });
});
