import { z } from "zod";

// Parses untrusted query strings into safe, bounded values.
export const boardQuerySchema = z.object({
  sort: z.enum(["latest", "trending", "top"]).catch("trending"),
  t: z.enum(["day", "week", "month", "all"]).catch("week"),
  q: z
    .string()
    .trim()
    .max(100)
    .optional()
    .catch(undefined),
  category: z
    .string()
    .regex(/^[a-z0-9-]{1,40}$/)
    .optional()
    .catch(undefined),
  page: z.coerce.number().int().min(1).max(500).catch(1),
});

export const commentSortSchema = z.enum(["best", "new", "old"]).catch("best");

export type SearchParams = Record<string, string | string[] | undefined>;

export function first(v: string | string[] | undefined): string | undefined {
  return Array.isArray(v) ? v[0] : v;
}

export function parseBoardQuery(sp: SearchParams) {
  return boardQuerySchema.parse({
    sort: first(sp.sort),
    t: first(sp.t),
    q: first(sp.q) || undefined,
    category: first(sp.category) || undefined,
    page: first(sp.page),
  });
}
