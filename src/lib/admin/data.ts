import "server-only";
import { db } from "../db";

// Admin-only reads. Never import from public pages.

export async function overviewStats() {
  const [r] = await db()`
    select
      (select count(*) from posts where created_at > now() - interval '24 hours')::int as posts_24h,
      (select count(*) from comments where created_at > now() - interval '24 hours')::int as comments_24h,
      ((select count(*) from post_votes where updated_at > now() - interval '24 hours') +
       (select count(*) from comment_votes where updated_at > now() - interval '24 hours') +
       (select count(*) from org_votes where updated_at > now() - interval '24 hours'))::int as votes_24h,
      (select count(*) from anon_sessions where created_at > now() - interval '24 hours')::int as new_sessions_24h,
      (select count(*) from anon_sessions where last_seen_at > now() - interval '24 hours')::int as active_sessions_24h,
      (select count(*) from reports where status = 'open')::int as open_reports,
      (select count(*) from posts where status = 'visible')::int as total_posts,
      (select count(*) from anon_sessions where restricted_until > now())::int as restricted_sessions`;
  return r as Record<string, number>;
}

export type ReportGroup = {
  target_type: "post" | "comment";
  target_id: string;
  post_id: string;
  school_slug: string;
  title: string | null;
  body: string;
  status: string;
  reasons: string[];
  details: string[];
  report_count: number;
  first_at: Date;
};

export async function openReports(): Promise<ReportGroup[]> {
  return db()<ReportGroup[]>`
    select r.target_type,
           coalesce(r.post_id, r.comment_id)::text as target_id,
           coalesce(p.id, c.post_id)::text as post_id,
           s.slug as school_slug,
           coalesce(p.title, cp.title) as title,
           left(coalesce(p.body, c.body), 400) as body,
           coalesce(p.status, c.status) as status,
           array_agg(distinct r.reason) as reasons,
           array_remove(array_agg(r.details), null) as details,
           count(*)::int as report_count,
           min(r.created_at) as first_at
    from reports r
    left join posts p on p.id = r.post_id
    left join comments c on c.id = r.comment_id
    left join posts cp on cp.id = c.post_id
    join schools s on s.id = coalesce(p.school_id, cp.school_id)
    where r.status = 'open'
    group by r.target_type, coalesce(r.post_id, r.comment_id), coalesce(p.id, c.post_id), s.slug,
             coalesce(p.title, cp.title), left(coalesce(p.body, c.body), 400), coalesce(p.status, c.status)
    order by count(*) desc, min(r.created_at)
    limit 100`;
}

export type AdminPost = {
  id: string;
  school_slug: string;
  title: string;
  body: string;
  status: string;
  locked: boolean;
  ads_disabled: boolean;
  score: number;
  comment_count: number;
  created_at: Date;
  has_author: boolean;
};

export async function searchPosts(q: string | undefined, onlyRemoved: boolean): Promise<AdminPost[]> {
  const sql = db();
  return sql<AdminPost[]>`
    select p.id::text, s.slug as school_slug, p.title, left(p.body, 300) as body, p.status, p.locked, p.ads_disabled,
           p.score, p.comment_count, p.created_at, (p.session_id is not null) as has_author
    from posts p join schools s on s.id = p.school_id
    where true
      ${q ? (/^\d{1,18}$/.test(q) ? sql`and p.id = ${q}` : sql`and p.search @@ websearch_to_tsquery('english', ${q})`) : sql``}
      ${onlyRemoved ? sql`and p.status = 'removed'` : sql``}
    order by p.created_at desc limit 50`;
}

export async function postComments(postId: string) {
  if (!/^\d{1,18}$/.test(postId)) return [];
  return db()<{ id: string; body: string; status: string; score: number; created_at: Date; has_author: boolean }[]>`
    select id::text, left(body, 300) as body, status, score, created_at, (session_id is not null) as has_author
    from comments where post_id = ${postId} order by created_at limit 500`;
}

/** Ranking-vote patterns that suggest automation or brigading. */
export async function suspiciousOrgVotes() {
  return db()<
    {
      org_id: string;
      name: string;
      kind: string;
      school: string;
      votes_24h: number;
      unverified_24h: number;
      fresh_session_24h: number;
      excluded_total: number;
    }[]
  >`
    select o.id::text as org_id, o.name, o.kind::text, s.short_name as school,
           count(*) filter (where v.updated_at > now() - interval '24 hours')::int as votes_24h,
           count(*) filter (where v.updated_at > now() - interval '24 hours' and ss.verified_at is null)::int as unverified_24h,
           count(*) filter (where v.updated_at > now() - interval '24 hours' and v.created_at - ss.created_at < interval '10 minutes')::int as fresh_session_24h,
           count(*) filter (where v.excluded)::int as excluded_total
    from organizations o
    join schools s on s.id = o.school_id
    join org_votes v on v.org_id = o.id
    join anon_sessions ss on ss.id = v.session_id
    group by o.id, o.name, o.kind, s.short_name
    having count(*) filter (where v.updated_at > now() - interval '24 hours') > 0 or count(*) filter (where v.excluded) > 0
    order by count(*) filter (where v.updated_at > now() - interval '24 hours' and ss.verified_at is null) desc
    limit 50`;
}

export async function moderationLog(limit = 200) {
  return db()<{ id: string; email: string; action: string; target_type: string; target_id: string; reason: string | null; created_at: Date }[]>`
    select m.id::text, a.email, m.action, m.target_type, m.target_id, m.reason, m.created_at
    from moderation_actions m join admin_users a on a.id = m.admin_id
    order by m.created_at desc limit ${limit}`;
}

export async function directory() {
  const sql = db();
  const schools = await sql<{ id: string; slug: string; name: string; short_name: string; city: string; state: string; popular: boolean; active: boolean }[]>`
    select id::text, slug, name, short_name, city, state, popular, active from schools order by name`;
  const orgs = await sql<{ id: string; school_slug: string; kind: string; name: string; verified: boolean; active: boolean }[]>`
    select o.id::text, s.slug as school_slug, o.kind::text, o.name, o.verified, o.active
    from organizations o join schools s on s.id = o.school_id order by s.name, o.kind, o.name`;
  return { schools, orgs };
}

export async function adCampaigns() {
  return db()<
    {
      id: string;
      name: string;
      advertiser: string;
      kind: string;
      headline: string | null;
      destination: string | null;
      school: string | null;
      placements: string[];
      starts_at: Date;
      ends_at: Date;
      enabled: boolean;
      impressions: number;
      clicks: number;
    }[]
  >`
    select c.id::text, c.name, c.advertiser, c.kind, c.headline, c.destination, s.short_name as school, c.placements,
           c.starts_at, c.ends_at, c.enabled,
           coalesce(sum(i.impressions), 0)::int as impressions, coalesce(sum(i.clicks), 0)::int as clicks
    from ad_campaigns c left join schools s on s.id = c.school_id left join ad_impressions_daily i on i.campaign_id = c.id
    group by c.id, s.short_name order by c.created_at desc`;
}
