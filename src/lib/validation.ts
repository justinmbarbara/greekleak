import { z } from "zod";

export const LIMITS = {
  titleMin: 5,
  titleMax: 150,
  bodyMin: 1,
  bodyMax: 5000,
  commentMax: 2000,
} as const;

// Strip control characters (except newline/tab) and normalize line endings.
const clean = (s: string) =>
  s
    .replace(/\r\n?/g, "\n")
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F​-‏‪-‮⁦-⁩]/g, "")
    .replace(/\n{4,}/g, "\n\n\n")
    .trim();

const id = z.string().regex(/^\d{1,18}$/, "Invalid id.");

export const newPostSchema = z.object({
  schoolSlug: z.string().regex(/^[a-z0-9-]{2,80}$/, "Invalid school."),
  title: z
    .string()
    .transform(clean)
    .pipe(
      z
        .string()
        .min(LIMITS.titleMin, `Title needs at least ${LIMITS.titleMin} characters.`)
        .max(LIMITS.titleMax, `Title can be at most ${LIMITS.titleMax} characters.`),
    ),
  body: z
    .string()
    .transform(clean)
    .pipe(
      z
        .string()
        .min(LIMITS.bodyMin, "Write something in the body.")
        .max(LIMITS.bodyMax, `Body can be at most ${LIMITS.bodyMax.toLocaleString()} characters.`),
    ),
  category: z
    .string()
    .regex(/^[a-z0-9-]{1,40}$/)
    .optional()
    .or(z.literal("").transform(() => undefined)),
});

export const newCommentSchema = z.object({
  postId: id,
  parentId: id.optional().or(z.literal("").transform(() => undefined)),
  body: z
    .string()
    .transform(clean)
    .pipe(
      z
        .string()
        .min(1, "Write a reply first.")
        .max(LIMITS.commentMax, `Replies can be at most ${LIMITS.commentMax.toLocaleString()} characters.`),
    ),
});

export const voteSchema = z.object({
  target: z.enum(["post", "comment", "org"]),
  id,
  value: z.union([z.literal(-1), z.literal(0), z.literal(1)]),
});

export const reportSchema = z.object({
  type: z.enum(["post", "comment"]),
  id,
  reason: z.enum(["threat", "doxxing", "harassment", "sexual", "defamation", "impersonation", "illegal", "spam"], {
    error: "Choose a reason.",
  }),
  details: z.string().transform(clean).pipe(z.string().max(500, "Details can be at most 500 characters.")).optional(),
});

export type FormState = {
  ok: boolean;
  message?: string;
  fieldErrors?: Partial<Record<string, string>>;
  resetKey?: number;
  challengeFailed?: boolean;
};

export function fieldErrors(error: z.ZodError): Partial<Record<string, string>> {
  const out: Partial<Record<string, string>> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form");
    out[key] ??= issue.message;
  }
  return out;
}
