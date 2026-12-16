import "server-only";
import { db } from "./db";

// Phase 2 baseline limits, enforced in Postgres per anonymous session.
// Phase 3 layers Turnstile and distributed (Upstash) limits per session and
// per keyed IP hash on top of these.

export const LIMITS_PER_SESSION = {
  posts: { max: 5, minutes: 60 },
  comments: { max: 30, minutes: 60 },
  votes: { max: 120, minutes: 10 },
  reports: { max: 20, minutes: 60 },
} as const;

type Kind = keyof typeof LIMITS_PER_SESSION;

export async function sessionOverLimit(kind: Kind, sessionId: string): Promise<boolean> {
  const { max, minutes } = LIMITS_PER_SESSION[kind];
  const sql = db();
  const since = sql`now() - make_interval(mins => ${minutes})`;
  const [row] =
    kind === "posts"
      ? await sql`select count(*)::int as n from posts where session_id = ${sessionId} and created_at > ${since}`
      : kind === "comments"
        ? await sql`select count(*)::int as n from comments where session_id = ${sessionId} and created_at > ${since}`
        : kind === "reports"
          ? await sql`select count(*)::int as n from reports where session_id = ${sessionId} and created_at > ${since}`
          : await sql`select (
              (select count(*) from post_votes where session_id = ${sessionId} and updated_at > ${since}) +
              (select count(*) from comment_votes where session_id = ${sessionId} and updated_at > ${since}) +
              (select count(*) from org_votes where session_id = ${sessionId} and updated_at > ${since}))::int as n`;
  return Number(row?.n ?? 0) >= max;
}
