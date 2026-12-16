"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { db, DbErrors, pgCode } from "@/lib/db";
import { requireWriteSession } from "@/lib/session";
import { sessionOverLimit } from "@/lib/abuse";
import { limitAll } from "@/lib/rate-limit";
import { ipKey } from "@/lib/client-ip";
import { markSessionVerified, sessionIsVerified, verifyTurnstile } from "@/lib/turnstile";
import { newCommentSchema, newPostSchema, voteSchema, reportSchema, fieldErrors, type FormState } from "@/lib/validation";

const SLOW_DOWN = "You're doing that too often. Take a break and try again later.";
const GENERIC = "Something went wrong. Please try again.";
const CHALLENGE_FAILED = "We couldn't confirm you're human. Complete the check and try again.";

/** Turnstile token from a form (the widget's hidden input). */
const tokenFrom = (fd: FormData) => {
  const v = fd.get("cf-turnstile-response");
  return typeof v === "string" ? v : null;
};

/** Unverified sessions may cast this many post/comment votes before a check. Org votes always need one. */
const FREE_VOTES_BEFORE_CHALLENGE = 10;

export async function createPost(_prev: FormState, formData: FormData): Promise<FormState> {
  const parsed = newPostSchema.safeParse({
    schoolSlug: formData.get("schoolSlug"),
    title: formData.get("title") ?? "",
    body: formData.get("body") ?? "",
    category: formData.get("category") ?? "",
  });
  if (!parsed.success) return { ok: false, fieldErrors: fieldErrors(parsed.error), message: "Fix the highlighted fields." };

  const session = await requireWriteSession();
  if (!session.ok) return { ok: false, message: session.message };
  const ip = await ipKey();
  const rl = await limitAll([["post:session:burst", session.id], ["post:ip", ip]]);
  if (!rl.success || (await sessionOverLimit("posts", session.id))) return { ok: false, message: SLOW_DOWN };
  const human = await verifyTurnstile(tokenFrom(formData), "post");
  if (!human.ok) return { ok: false, message: CHALLENGE_FAILED, challengeFailed: true, resetKey: Date.now() };
  if (!human.skipped) await markSessionVerified(session.id);

  const { schoolSlug, title, body, category } = parsed.data;
  let id: string;
  try {
    const [row] = await db()`select create_post(${session.id}, ${schoolSlug}, ${category ?? null}, ${title}, ${body}) as id`;
    id = String(row.id);
  } catch (e) {
    const code = pgCode(e);
    if (code === DbErrors.duplicate) return { ok: false, message: "That exact post already exists on this board." };
    if (code === DbErrors.notFound) return { ok: false, message: "That university board doesn't exist." };
    console.error("createPost failed", code);
    return { ok: false, message: GENERIC };
  }
  revalidatePath(`/schools/${schoolSlug}`);
  redirect(`/schools/${schoolSlug}/posts/${id}`);
}

export async function createComment(_prev: FormState, formData: FormData): Promise<FormState> {
  const parsed = newCommentSchema.safeParse({
    postId: formData.get("postId"),
    parentId: formData.get("parentId") ?? "",
    body: formData.get("body") ?? "",
  });
  if (!parsed.success) return { ok: false, fieldErrors: fieldErrors(parsed.error), message: parsed.error.issues[0]?.message };

  const session = await requireWriteSession();
  if (!session.ok) return { ok: false, message: session.message };
  const rl = await limitAll([["comment:session:burst", session.id], ["comment:ip", await ipKey()]]);
  if (!rl.success || (await sessionOverLimit("comments", session.id))) return { ok: false, message: SLOW_DOWN };
  const human = await verifyTurnstile(tokenFrom(formData), "comment");
  if (!human.ok) return { ok: false, message: CHALLENGE_FAILED, challengeFailed: true, resetKey: Date.now() };
  if (!human.skipped) await markSessionVerified(session.id);

  const { postId, parentId, body } = parsed.data;
  try {
    await db()`select create_comment(${session.id}, ${postId}, ${parentId ?? null}, ${body})`;
  } catch (e) {
    const code = pgCode(e);
    if (code === DbErrors.duplicate) return { ok: false, message: "You already posted that reply." };
    if (code === DbErrors.locked) return { ok: false, message: "This discussion is locked." };
    if (code === DbErrors.notFound) return { ok: false, message: "That post or reply no longer exists." };
    console.error("createComment failed", code);
    return { ok: false, message: GENERIC };
  }
  const [p] = await db()`select s.slug from posts p join schools s on s.id = p.school_id where p.id = ${postId}`;
  if (p) revalidatePath(`/schools/${p.slug}/posts/${postId}`);
  return { ok: true, message: "Reply posted.", resetKey: Date.now() };
}

export type VoteResult =
  | { ok: true; value: -1 | 0 | 1; score: number; upvotes: number; downvotes: number }
  | { ok: false; message: string; challenge?: boolean };

export async function castVote(input: { target: string; id: string; value: number; token?: string }): Promise<VoteResult> {
  const parsed = voteSchema.safeParse({ target: input.target, id: input.id, value: input.value });
  if (!parsed.success) return { ok: false, message: "Invalid vote." };
  const session = await requireWriteSession();
  if (!session.ok) return { ok: false, message: session.message };
  const rl = await limitAll([["vote:session:burst", session.id], ["vote:ip", await ipKey()]]);
  if (!rl.success || (await sessionOverLimit("votes", session.id))) return { ok: false, message: SLOW_DOWN };

  const { target, id, value } = parsed.data;
  // Risk-based check: rankings votes always, other votes after a few from an unverified session.
  if (value !== 0 && !(await sessionIsVerified(session.id))) {
    const needs = target === "org" || (await unverifiedVoteCount(session.id)) >= FREE_VOTES_BEFORE_CHALLENGE;
    if (needs) {
      const human = await verifyTurnstile(input.token, "vote");
      if (!human.ok) return { ok: false, challenge: true, message: "Quick check to confirm you're human." };
      if (!human.skipped) await markSessionVerified(session.id);
    }
  }
  try {
    const [row] = await db()<{ value: number; upvotes: number; downvotes: number }[]>`
      select * from cast_vote(${target}, ${id}, ${session.id}, ${value}::smallint)`;
    return {
      ok: true,
      value: row.value as -1 | 0 | 1,
      upvotes: row.upvotes,
      downvotes: row.downvotes,
      score: row.upvotes - row.downvotes,
    };
  } catch (e) {
    if (pgCode(e) === DbErrors.notFound) return { ok: false, message: "That item no longer exists." };
    console.error("castVote failed", pgCode(e));
    return { ok: false, message: GENERIC };
  }
}

export async function createReport(_prev: FormState, formData: FormData): Promise<FormState> {
  const parsed = reportSchema.safeParse({
    type: formData.get("type"),
    id: formData.get("id"),
    reason: formData.get("reason") ?? "",
    details: formData.get("details") ?? "",
  });
  if (!parsed.success) return { ok: false, fieldErrors: fieldErrors(parsed.error), message: "Choose a reason." };
  const session = await requireWriteSession();
  if (!session.ok) return { ok: false, message: session.message };
  const rl = await limitAll([["report:ip", await ipKey()]]);
  if (!rl.success || (await sessionOverLimit("reports", session.id))) return { ok: false, message: SLOW_DOWN };
  const { type, id, reason, details } = parsed.data;
  try {
    await db()`select create_report(${session.id}, ${type}, ${id}, ${reason}, ${details ?? ""})`;
  } catch (e) {
    if (pgCode(e) === DbErrors.notFound) return { ok: false, message: "That content no longer exists." };
    console.error("createReport failed", pgCode(e));
    return { ok: false, message: GENERIC };
  }
  return { ok: true, message: "Thanks. Moderators will review this report." };
}


async function unverifiedVoteCount(sessionId: string): Promise<number> {
  const [r] = await db()<{ n: number }[]>`
    select ((select count(*) from post_votes where session_id = ${sessionId}) +
            (select count(*) from comment_votes where session_id = ${sessionId}))::int as n`;
  return r?.n ?? 0;
}

/** No-JS / pre-hydration fallback for vote buttons (progressive enhancement). */
export async function castVoteForm(fd: FormData): Promise<void> {
  const value = Number(fd.get("value"));
  await castVote({ target: String(fd.get("target") ?? ""), id: String(fd.get("id") ?? ""), value });
  revalidatePath("/schools", "layout");
}
