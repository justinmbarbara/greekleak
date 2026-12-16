// Scoring math shared by boards and Greek rankings.
// Pure functions: unit tested in tests/unit/ranking.test.ts.

/** Minimum total votes before an organization gets a numbered rank. */
export const MIN_RANKING_VOTES = 20;

/**
 * Lower bound of the Wilson score interval for the share of upvotes.
 * A chapter with 9 up / 1 down (90%, n=10) ranks below one with
 * 170 up / 30 down (85%, n=200), because small samples are uncertain.
 * z = 1.96 gives a 95% interval.
 */
export function wilsonLowerBound(up: number, down: number, z = 1.96): number {
  const n = up + down;
  if (n <= 0) return 0;
  const p = up / n;
  const z2 = z * z;
  const centre = p + z2 / (2 * n);
  const margin = z * Math.sqrt((p * (1 - p) + z2 / (4 * n)) / n);
  return Math.max(0, (centre - margin) / (1 + z2 / n));
}

/**
 * Trending score: net votes plus a little weight for discussion,
 * decayed by age so fresh posts can surface. Gravity 1.6 means a post
 * loses roughly half its standing in its first ~8 hours.
 */
export function trendingScore(
  score: number,
  commentCount: number,
  createdAt: Date,
  now: Date,
  gravity = 1.6,
): number {
  const ageHours = Math.max(0, (now.getTime() - createdAt.getTime()) / 3_600_000);
  const engagement = Math.max(0, score) + commentCount * 0.5;
  return engagement / Math.pow(ageHours + 2, gravity);
}

export const TOP_WINDOW_HOURS = {
  day: 24,
  week: 24 * 7,
  month: 24 * 30,
  all: Number.POSITIVE_INFINITY,
} as const;

/** Apply a vote change and return the new tallies (used by fixtures and tests). */
export function applyVote(
  tally: { up: number; down: number },
  previous: -1 | 0 | 1,
  next: -1 | 0 | 1,
): { up: number; down: number } {
  let { up, down } = tally;
  if (previous === 1) up -= 1;
  if (previous === -1) down -= 1;
  if (next === 1) up += 1;
  if (next === -1) down += 1;
  return { up: Math.max(0, up), down: Math.max(0, down) };
}
