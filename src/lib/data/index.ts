import "server-only";
import { connection } from "next/server";
import { db } from "../db";
import { MIN_RANKING_VOTES, TOP_WINDOW_HOURS, wilsonLowerBound } from "../ranking";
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
  VoteValue,
} from "./types";

// Data access layer: the only module that reads content from Postgres.
// Every function is request-time (connection()) and returns public shapes only.

export const PAGE_SIZE = 20;
const TRENDING_POOL = 1000; // trending ranks the newest N posts per board
const ID = /^\d{1,18}$/;

type SchoolRow = {
  id: bigint;
  slug: string;
  name: string;
  short_name: string;
  city: string;
  state: string;
  popular: boolean;
  last_activity_at: Date | null;
  post_count: number;
};

const toSchool = (r: SchoolRow): School => ({
  id: String(r.id),
  slug: r.slug,
  name: r.name,
  shortName: r.short_name,
  city: r.city,
  state: r.state,
  popular: r.popular,
  postCount: Number(r.post_count),
  lastActivityAt: r.last_activity_at?.toISOString() ?? null,
});

export async function listSchools(opts: { q?: string } = {}): Promise<School[]> {
  await connection();
  const q = opts.q?.trim().slice(0, 80);
  const like = q ? `%${q.replace(/[\\%_]/g, (m) => `\\${m}`)}%` : null;
  const rows = await db()<SchoolRow[]>`
    select s.id, s.slug, s.name, s.short_name, s.city, s.state, s.popular, s.last_activity_at,
           (select count(*) from posts p where p.school_id = s.id and p.status = 'visible')::int as post_count
    from schools s
    where s.active ${like ? db()`and (s.name ilike ${like} or s.short_name ilike ${like} or s.city ilike ${like})` : db()``}
    order by s.name`;
  return rows.map(toSchool);
}

export async function getSchool(slug: string): Promise<School | null> {
  await connection();
  if (!/^[a-z0-9-]{2,80}$/.test(slug)) return null;
  const [row] = await db()<SchoolRow[]>`
    select s.id, s.slug, s.name, s.short_name, s.city, s.state, s.popular, s.last_activity_at,
           (select count(*) from posts p where p.school_id = s.id and p.status = 'visible')::int as post_count
    from schools s where s.slug = ${slug} and s.active`;
  return row ? toSchool(row) : null;
}

export async function listRecentlyActiveSchools(limit = 6): Promise<School[]> {
  return (await listSchools())
    .filter((s) => s.lastActivityAt)
    .sort((a, b) => (b.lastActivityAt ?? "").localeCompare(a.lastActivityAt ?? ""))
    .slice(0, limit);
}

export async function listCategories(): Promise<Category[]> {
  await connection();
  return db()<Category[]>`select slug, name from categories order by sort_order, name`;
}

type PostRow = {
  id: bigint;
  school_slug: string;
  title: string;
  body: string;
  category_slug: string | null;
  category_name: string | null;
  score: number;
  upvotes: number;
  downvotes: number;
  comment_count: number;
  created_at: Date;
  locked: boolean;
};

function toSummary(r: PostRow): PostSummary {
  const body = r.body;
  return {
    id: String(r.id),
    schoolSlug: r.school_slug,
    title: r.title,
    preview: body.length > 180 ? `${body.slice(0, 177).trimEnd()}…` : body,
    category: r.category_slug ? { slug: r.category_slug, name: r.category_name ?? r.category_slug } : null,
    score: r.score,
    upvotes: r.upvotes,
    downvotes: r.downvotes,
    commentCount: r.comment_count,
    createdAt: r.created_at.toISOString(),
    locked: r.locked,
  };
}

export async function listPosts(opts: {
  schoolSlug: string;
  sort: PostSort;
  window: TopWindow;
  q?: string;
  category?: string;
  page: number;
}): Promise<Page<PostSummary>> {
  await connection();
  const sql = db();
  const offset = (opts.page - 1) * PAGE_SIZE;
  const filters = sql`
    p.school_id = (select id from schools where slug = ${opts.schoolSlug})
    and p.status = 'visible'
    ${opts.category ? sql`and p.category_id = (select id from categories where slug = ${opts.category})` : sql``}
    ${opts.q ? sql`and p.search @@ websearch_to_tsquery('english', ${opts.q})` : sql``}`;
  const cols = sql`p.id, ${opts.schoolSlug}::text as school_slug, left(p.body, 200) as body, p.title,
    c.slug as category_slug, c.name as category_name, p.score, p.upvotes, p.downvotes, p.comment_count, p.created_at, p.locked`;

  let rows: PostRow[];
  if (opts.sort === "latest") {
    rows = await sql<PostRow[]>`
      select ${cols} from posts p left join categories c on c.id = p.category_id
      where ${filters} order by p.created_at desc, p.id desc limit ${PAGE_SIZE + 1} offset ${offset}`;
  } else if (opts.sort === "top") {
    const hours = TOP_WINDOW_HOURS[opts.window];
    rows = await sql<PostRow[]>`
      select ${cols} from posts p left join categories c on c.id = p.category_id
      where ${filters} ${Number.isFinite(hours) ? sql`and p.created_at > now() - make_interval(hours => ${hours})` : sql``}
      order by p.score desc, p.created_at desc, p.id desc limit ${PAGE_SIZE + 1} offset ${offset}`;
  } else {
    // Same formula as trendingScore() in src/lib/ranking.ts.
    rows = await sql<PostRow[]>`
      select ${cols} from (
        select * from posts p where ${filters} order by p.created_at desc limit ${TRENDING_POOL}
      ) p left join categories c on c.id = p.category_id
      order by (greatest(p.score, 0) + 0.5 * p.comment_count)
               / power(extract(epoch from (now() - p.created_at)) / 3600 + 2, 1.6) desc, p.id desc
      limit ${PAGE_SIZE + 1} offset ${offset}`;
  }
  return {
    items: rows.slice(0, PAGE_SIZE).map(toSummary),
    page: opts.page,
    hasNext: rows.length > PAGE_SIZE,
  };
}

export async function getPost(schoolSlug: string, id: string): Promise<Post | null> {
  await connection();
  if (!ID.test(id)) return null;
  const [row] = await db()<(PostRow & { ads_disabled: boolean })[]>`
    select p.id, s.slug as school_slug, p.title, p.body, c.slug as category_slug, c.name as category_name,
           p.score, p.upvotes, p.downvotes, p.comment_count, p.created_at, p.locked, p.ads_disabled
    from posts p join schools s on s.id = p.school_id left join categories c on c.id = p.category_id
    where p.id = ${id} and s.slug = ${schoolSlug} and p.status = 'visible'`;
  return row ? { ...toSummary(row), body: row.body, adsDisabled: row.ads_disabled } : null;
}

export async function listComments(postId: string, sort: CommentSort): Promise<Comment[]> {
  await connection();
  if (!ID.test(postId)) return [];
  const order =
    sort === "new"
      ? db()`created_at desc, id desc`
      : sort === "old"
        ? db()`created_at asc, id asc`
        : db()`score desc, created_at asc, id asc`;
  const rows = await db()<
    { id: bigint; post_id: bigint; parent_id: bigint | null; body: string; score: number; created_at: Date; status: string }[]
  >`
    select id, post_id, parent_id, case when status = 'visible' then body else '' end as body, score, created_at, status
    from comments where post_id = ${postId} order by ${order} limit 1000`;
  return rows.map((r) => ({
    id: String(r.id),
    postId: String(r.post_id),
    parentId: r.parent_id === null ? null : String(r.parent_id),
    body: r.body,
    score: r.score,
    createdAt: r.created_at.toISOString(),
    removed: r.status !== "visible",
  }));
}

export async function listRankedOrganizations(schoolSlug: string, kind: OrgKind): Promise<RankedOrganization[]> {
  await connection();
  // Ratings count only votes not excluded by automated abuse rules.
  const rows = await db()<{ id: bigint; name: string; chapter: string | null; up: number; down: number }[]>`
    select o.id, o.name, o.chapter,
           count(v.*) filter (where v.value = 1 and not v.excluded)::int as up,
           count(v.*) filter (where v.value = -1 and not v.excluded)::int as down
    from organizations o
    left join org_votes v on v.org_id = o.id
    where o.school_id = (select id from schools where slug = ${schoolSlug})
      and o.kind = ${kind} and o.active and o.verified
    group by o.id`;
  const orgs: RankedOrganization[] = rows
    .map((r) => ({
      id: String(r.id),
      schoolSlug,
      kind,
      name: r.name,
      chapter: r.chapter,
      upvotes: r.up,
      downvotes: r.down,
      totalVotes: r.up + r.down,
      rating: wilsonLowerBound(r.up, r.down),
      rank: null as number | null,
    }))
    .sort((a, b) => {
      const ar = a.totalVotes >= MIN_RANKING_VOTES ? 1 : 0;
      const br = b.totalVotes >= MIN_RANKING_VOTES ? 1 : 0;
      return br - ar || b.rating - a.rating || a.name.localeCompare(b.name);
    });
  let rank = 0;
  for (const o of orgs) if (o.totalVotes >= MIN_RANKING_VOTES) o.rank = ++rank;
  return orgs;
}

/** The current session's existing votes on a set of targets (for button state). */
export async function viewerVotes(
  sessionId: string | null,
  target: "post" | "comment" | "org",
  ids: string[],
): Promise<Record<string, VoteValue>> {
  const clean = ids.filter((i) => ID.test(i));
  if (!sessionId || clean.length === 0) return {};
  const sql = db();
  const rows =
    target === "post"
      ? await sql<{ id: bigint; value: number }[]>`select post_id as id, value from post_votes where session_id = ${sessionId} and post_id in ${sql(clean)}`
      : target === "comment"
        ? await sql<{ id: bigint; value: number }[]>`select comment_id as id, value from comment_votes where session_id = ${sessionId} and comment_id in ${sql(clean)}`
        : await sql<{ id: bigint; value: number }[]>`select org_id as id, value from org_votes where session_id = ${sessionId} and org_id in ${sql(clean)}`;
  return Object.fromEntries(rows.map((r) => [String(r.id), r.value as VoteValue]));
}
