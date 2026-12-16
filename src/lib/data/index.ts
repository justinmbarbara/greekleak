import "server-only";
import { connection } from "next/server";

// Data access layer. Every page reads through these functions.
// Phase 1: backed by DEV ONLY fixtures. Phase 2 swaps the bodies for
// Postgres queries without changing the signatures.

import {
  fixtureCategories,
  fixtureComments,
  fixtureOrgs,
  fixturePosts,
  fixtureSchools,
  type FixturePost,
} from "./fixtures";
import { MIN_RANKING_VOTES, TOP_WINDOW_HOURS, trendingScore, wilsonLowerBound } from "../ranking";
import type {
  Category,
  Comment,
  CommentSort,
  OrgKind,
  Page,
  Post,
  PostSort,
  PostSummary,
  RankedOrganization,
  School,
  TopWindow,
} from "./types";

export const PAGE_SIZE = 20;

// Every read is request-time data: opt out of prerendering before touching the clock or the store.
async function assertFixturesAllowed() {
  await connection();
  if (process.env.APP_ENV === "production") {
    throw new Error("Fixture data must never be served in production. Configure the database.");
  }
}

const isoMinutesAgo = (now: Date, minutes: number) => new Date(now.getTime() - minutes * 60_000).toISOString();

function toSummary(p: FixturePost, now: Date): PostSummary {
  const category = fixtureCategories.find((c) => c.slug === p.category) ?? null;
  return {
    id: p.id,
    schoolSlug: p.school,
    title: p.title,
    preview: p.body.length > 180 ? `${p.body.slice(0, 177).trimEnd()}…` : p.body,
    category,
    score: p.up - p.down,
    upvotes: p.up,
    downvotes: p.down,
    commentCount: fixtureComments.filter((c) => c.postId === p.id && !c.removed).length,
    createdAt: isoMinutesAgo(now, p.minutesAgo),
    locked: Boolean(p.locked),
  };
}

export async function listSchools(opts: { q?: string } = {}): Promise<School[]> {
  await assertFixturesAllowed();
  const now = new Date();
  const q = opts.q?.trim().toLowerCase();
  return fixtureSchools
    .filter((s) => !q || s.name.toLowerCase().includes(q) || s.shortName.toLowerCase().includes(q) || s.city.toLowerCase().includes(q))
    .map((s) => {
      const posts = fixturePosts.filter((p) => p.school === s.slug);
      const latest = posts.reduce<number | null>((m, p) => (m === null || p.minutesAgo < m ? p.minutesAgo : m), null);
      return {
        id: s.slug,
        slug: s.slug,
        name: s.name,
        shortName: s.shortName,
        city: s.city,
        state: s.state,
        popular: s.popular,
        postCount: posts.length,
        lastActivityAt: latest === null ? null : isoMinutesAgo(now, latest),
      };
    });
}

export async function getSchool(slug: string): Promise<School | null> {
  return (await listSchools()).find((s) => s.slug === slug) ?? null;
}

export async function listRecentlyActiveSchools(limit = 6): Promise<School[]> {
  return (await listSchools())
    .filter((s) => s.lastActivityAt)
    .sort((a, b) => (b.lastActivityAt ?? "").localeCompare(a.lastActivityAt ?? ""))
    .slice(0, limit);
}

export async function listCategories(): Promise<Category[]> {
  return fixtureCategories;
}

export async function listPosts(opts: {
  schoolSlug: string;
  sort: PostSort;
  window: TopWindow;
  q?: string;
  category?: string;
  page: number;
}): Promise<Page<PostSummary>> {
  await assertFixturesAllowed();
  const now = new Date();
  const q = opts.q?.trim().toLowerCase();
  let rows = fixturePosts
    .filter((p) => p.school === opts.schoolSlug)
    .filter((p) => !opts.category || p.category === opts.category)
    .filter((p) => !q || p.title.toLowerCase().includes(q) || p.body.toLowerCase().includes(q))
    .map((p) => toSummary(p, now));

  if (opts.sort === "latest") {
    rows.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  } else if (opts.sort === "top") {
    const hours = TOP_WINDOW_HOURS[opts.window];
    rows = rows.filter((r) => (now.getTime() - new Date(r.createdAt).getTime()) / 3_600_000 <= hours);
    rows.sort((a, b) => b.score - a.score || b.createdAt.localeCompare(a.createdAt));
  } else {
    const t = (r: PostSummary) => trendingScore(r.score, r.commentCount, new Date(r.createdAt), now);
    rows.sort((a, b) => t(b) - t(a));
  }

  const start = (opts.page - 1) * PAGE_SIZE;
  return {
    items: rows.slice(start, start + PAGE_SIZE),
    page: opts.page,
    hasNext: rows.length > start + PAGE_SIZE,
  };
}

export async function getPost(schoolSlug: string, id: string): Promise<Post | null> {
  await assertFixturesAllowed();
  const p = fixturePosts.find((x) => x.id === id && x.school === schoolSlug);
  if (!p) return null;
  return { ...toSummary(p, new Date()), body: p.body };
}

export async function listComments(postId: string, sort: CommentSort): Promise<Comment[]> {
  await assertFixturesAllowed();
  const now = new Date();
  const rows: Comment[] = fixtureComments
    .filter((c) => c.postId === postId)
    .map((c) => ({
      id: c.id,
      postId: c.postId,
      parentId: c.parentId,
      body: c.removed ? "" : c.body,
      score: c.score,
      createdAt: isoMinutesAgo(now, c.minutesAgo),
      removed: Boolean(c.removed),
    }));
  if (sort === "new") rows.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  else if (sort === "old") rows.sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  else rows.sort((a, b) => b.score - a.score || a.createdAt.localeCompare(b.createdAt));
  return rows;
}

export async function listRankedOrganizations(schoolSlug: string, kind: OrgKind): Promise<RankedOrganization[]> {
  await assertFixturesAllowed();
  const orgs = fixtureOrgs
    .filter((o) => o.school === schoolSlug && o.kind === kind)
    .map((o) => ({
      id: o.id,
      schoolSlug: o.school,
      kind: o.kind,
      name: o.name,
      chapter: null,
      upvotes: o.up,
      downvotes: o.down,
      totalVotes: o.up + o.down,
      rating: wilsonLowerBound(o.up, o.down),
      rank: null as number | null,
    }))
    .sort((a, b) => {
      const aRanked = a.totalVotes >= MIN_RANKING_VOTES ? 1 : 0;
      const bRanked = b.totalVotes >= MIN_RANKING_VOTES ? 1 : 0;
      return bRanked - aRanked || b.rating - a.rating || a.name.localeCompare(b.name);
    });
  let rank = 0;
  for (const o of orgs) if (o.totalVotes >= MIN_RANKING_VOTES) o.rank = ++rank;
  return orgs;
}
