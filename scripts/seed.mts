// Seeds reference data (schools, categories). With --fixtures, also loads
// DEV ONLY fictional posts, replies, sample organizations and synthetic votes.
// Usage: node --env-file=.env.local scripts/seed.mts [--fixtures] [--reset]
import postgres from "postgres";
import { chapters } from "./seed-data/chapters.mts";
import { fixtureCategories, fixtureComments, fixtureOrgs, fixturePosts, fixtureSchools } from "./seed-data/fixtures.mts";

const url = process.env.DATABASE_URL;
if (!url) throw new Error("DATABASE_URL is not set");
const withFixtures = process.argv.includes("--fixtures");
const reset = process.argv.includes("--reset");
if (withFixtures && process.env.APP_ENV === "production") {
  throw new Error("Refusing to load fictional fixtures into production.");
}

const sql = postgres(url, { max: 1, onnotice: () => {} });

await sql.begin(async (tx) => {
  if (reset) {
    await tx`truncate post_votes, comment_votes, org_votes, reports, comments, posts, organizations, anon_sessions restart identity cascade`;
  }
  // Reference data: real university names are fine; they're a directory.
  for (const s of fixtureSchools) {
    await tx`insert into schools (slug, name, short_name, city, state, popular)
             values (${s.slug}, ${s.name}, ${s.shortName}, ${s.city}, ${s.state}, ${s.popular})
             on conflict (slug) do update set name = excluded.name, short_name = excluded.short_name,
               city = excluded.city, state = excluded.state, popular = excluded.popular`;
  }
  for (const [i, c] of fixtureCategories.entries()) {
    await tx`insert into categories (slug, name, sort_order) values (${c.slug}, ${c.name}, ${i})
             on conflict (slug) do update set name = excluded.name, sort_order = excluded.sort_order`;
  }
  for (const c of chapters) {
    await tx`insert into organizations (school_id, kind, name, verified)
             values ((select id from schools where slug = ${c.school}), ${c.kind}, ${c.name}, true)
             on conflict (school_id, kind, name) do update set verified = true, active = true`;
  }
  if (!withFixtures) return;

  // Synthetic sessions so fixture vote counters match real vote rows.
  await tx`insert into anon_sessions (id)
           select ('00000000-0000-4000-8000-' || lpad(to_hex(g), 12, '0'))::uuid from generate_series(1, 400) g
           on conflict do nothing`;

  const postIds = new Map<string, number>();
  for (const p of fixturePosts) {
    const [row] = await tx`
      insert into posts (school_id, category_id, title, body, content_hash, is_fixture, locked, created_at)
      values ((select id from schools where slug = ${p.school}),
              (select id from categories where slug = ${p.category}),
              ${p.title}, ${p.body}, digest(${p.id}, 'sha256'), true, ${Boolean(p.locked)},
              now() - make_interval(mins => ${p.minutesAgo}))
      returning id`;
    postIds.set(p.id, Number(row.id));
    await tx`insert into post_votes (post_id, session_id, value)
             select ${row.id}, ('00000000-0000-4000-8000-' || lpad(to_hex(g), 12, '0'))::uuid,
                    case when g <= ${p.up} then 1 else -1 end
             from generate_series(1, ${p.up + p.down}) g`;
  }
  const commentIds = new Map<string, number>();
  for (const c of fixtureComments) {
    const postId = postIds.get(c.postId)!;
    const parentId = c.parentId ? commentIds.get(c.parentId) ?? null : null;
    const [row] = await tx`
      insert into comments (post_id, parent_id, body, content_hash, depth, status, is_fixture, created_at)
      values (${postId}, ${parentId}, ${c.body}, digest(${c.id}, 'sha256'),
              coalesce((select depth + 1 from comments where id = ${parentId}), 0),
              ${c.removed ? "removed" : "visible"}, true, now() - make_interval(mins => ${c.minutesAgo}))
      returning id`;
    commentIds.set(c.id, Number(row.id));
    const up = Math.max(0, c.score) + 2;
    const down = up - c.score;
    await tx`insert into comment_votes (comment_id, session_id, value)
             select ${row.id}, ('00000000-0000-4000-8000-' || lpad(to_hex(g), 12, '0'))::uuid,
                    case when g <= ${up} then 1 else -1 end
             from generate_series(1, ${up + down}) g`;
  }
  for (const o of fixtureOrgs) {
    const [row] = await tx`
      insert into organizations (school_id, kind, name, verified)
      values ((select id from schools where slug = ${o.school}), ${o.kind}, ${o.name}, true)
      on conflict (school_id, kind, name) do update set verified = true returning id`;
    await tx`insert into org_votes (org_id, session_id, value)
             select ${row.id}, ('00000000-0000-4000-8000-' || lpad(to_hex(g), 12, '0'))::uuid,
                    case when g <= ${o.up} then 1 else -1 end
             from generate_series(1, ${o.up + o.down}) g
             on conflict do nothing`;
  }
  // Recompute counters from vote rows (the invariant the app maintains).
  await tx`update posts p set upvotes = coalesce(v.up, 0), downvotes = coalesce(v.down, 0),
             comment_count = (select count(*) from comments c where c.post_id = p.id and c.status = 'visible')
           from (select post_id, count(*) filter (where value = 1) up, count(*) filter (where value = -1) down
                 from post_votes group by post_id) v where v.post_id = p.id`;
  await tx`update posts p set comment_count = (select count(*) from comments c where c.post_id = p.id and c.status = 'visible')`;
  await tx`update comments c set upvotes = v.up, downvotes = v.down
           from (select comment_id, count(*) filter (where value = 1) up, count(*) filter (where value = -1) down
                 from comment_votes group by comment_id) v where v.comment_id = c.id`;
  await tx`update organizations o set upvotes = v.up, downvotes = v.down
           from (select org_id, count(*) filter (where value = 1) up, count(*) filter (where value = -1) down
                 from org_votes group by org_id) v where v.org_id = o.id`;
  await tx`update schools s set last_activity_at = (select max(created_at) from posts p where p.school_id = s.id)`;
});
console.log(withFixtures ? "Seeded reference data + DEV fixtures" : "Seeded reference data");
await sql.end();
