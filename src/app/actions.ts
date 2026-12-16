"use server";

import { newCommentSchema, newPostSchema, fieldErrors, type FormState } from "@/lib/validation";

// Phase 1: inputs are validated on the server, but nothing is stored yet.
// Phase 2 adds the session check, Turnstile, rate limits and the insert.

const NOT_CONNECTED = "Looks good, but posting isn't connected to the database yet. This arrives in the next milestone.";

export async function createPost(_prev: FormState, formData: FormData): Promise<FormState> {
  const parsed = newPostSchema.safeParse({
    schoolSlug: formData.get("schoolSlug"),
    title: formData.get("title") ?? "",
    body: formData.get("body") ?? "",
    category: formData.get("category") ?? "",
  });
  if (!parsed.success) return { ok: false, fieldErrors: fieldErrors(parsed.error), message: "Fix the highlighted fields." };
  return { ok: false, message: NOT_CONNECTED };
}

export async function createComment(_prev: FormState, formData: FormData): Promise<FormState> {
  const parsed = newCommentSchema.safeParse({
    postId: formData.get("postId"),
    parentId: formData.get("parentId") ?? "",
    body: formData.get("body") ?? "",
  });
  if (!parsed.success) return { ok: false, fieldErrors: fieldErrors(parsed.error), message: parsed.error.issues[0]?.message };
  return { ok: false, message: NOT_CONNECTED };
}
