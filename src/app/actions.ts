"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { db, DbErrors, pgCode } from "@/lib/db";
import { requireWriteSession } from "@/lib/session";
import { sessionOverLimit } from "@/lib/abuse";
import { newCommentSchema, newPostSchema, voteSchema, reportSchema, fieldErrors, type FormState } from "@/lib/validation";

const SLOW_DOWN = "You're doing that too often. Take a break and try again later.";
const GENERIC = "Something went wrong. Please try again.";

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
  if (await sessionOverLimit("posts", session.id)) return { ok: false, message: SLOW_DOWN };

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
  if (await sessionOverLimit("comments", session.id)) return { ok: false, message: SLOW_DOWN };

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
  | { ok: false; message: string };

export async function castVote(input: { target: string; id: string; value: number }): Promise<VoteResult> {
  const parsed = voteSchema.safeParse(input);
  if (!parsed.success) return { ok: false, message: "Invalid vote." };
  const session = await requireWriteSession();
  if (!session.ok) return { ok: false, message: session.message };
  if (await sessionOverLimit("votes", session.id)) return { ok: false, message: SLOW_DOWN };

  const { target, id, value } = parsed.data;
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
  if (await sessionOverLimit("reports", session.id)) return { ok: false, message: SLOW_DOWN };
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

