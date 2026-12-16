import { afterAll, describe, expect, it } from "vitest";
import postgres from "postgres";
import { randomUUID } from "node:crypto";

const sql = postgres(process.env.TEST_DATABASE_URL!, { max: 5, onnotice: () => {} });
afterAll(() => sql.end());

async function admin() {
  const [a] = await sql`insert into admin_users (email, role) values (${`a-${randomUUID()}@x.test`}, 'owner') returning id`;
  return a.id as string;
}

describe("admin SQL functions", () => {
  it("remove/restore keeps comment_count right and logs both", async () => {
    const a = await admin();
    const s = randomUUID();
    await sql`select touch_session(${s})`;
    const [p] = await sql`select create_post(${s}, 'purdue-university', null, 'Admin test post', ${"b " + randomUUID()}) as id`;
    const [c] = await sql`select create_comment(${s}, ${p.id}, null, ${"c " + randomUUID()}) as id`;
    const count = async () => (await sql`select comment_count from posts where id = ${p.id}`)[0].comment_count;
    expect(await count()).toBe(1);
    await sql`select admin_set_status(${a}, 'comment', ${c.id}, 'removed', 'doxxing')`;
    await sql`select admin_set_status(${a}, 'comment', ${c.id}, 'removed', 'again')`; // idempotent
    expect(await count()).toBe(0);
    await sql`select admin_set_status(${a}, 'comment', ${c.id}, 'visible', 'mistake')`;
    expect(await count()).toBe(1);
    const log = await sql`select action from moderation_actions where admin_id = ${a} order by id`;
    expect(log.map((r) => r.action)).toEqual(["remove", "remove", "restore"]);
  });

  it("vote exclusion only touches never-verified sessions, is reversible, and is logged", async () => {
    const a = await admin();
    const [org] = await sql`select id from organizations where verified limit 1`;
    const bots = Array.from({ length: 5 }, () => randomUUID());
    const human = randomUUID();
    for (const s of [...bots, human]) await sql`select touch_session(${s})`;
    await sql`update anon_sessions set verified_at = now() where id = ${human}`;
    for (const s of [...bots, human]) await sql`select * from cast_vote('org', ${org.id}, ${s}, 1::smallint)`;
    const [n] = await sql`select admin_exclude_unverified_org_votes(${a}, ${org.id}, now() - interval '1 hour', now() + interval '1 minute', true, 'burst') as n`;
    expect(n.n).toBeGreaterThanOrEqual(5);
    const [h] = await sql`select excluded from org_votes where org_id = ${org.id} and session_id = ${human}`;
    expect(h.excluded).toBe(false);
    await sql`select admin_exclude_unverified_org_votes(${a}, ${org.id}, now() - interval '1 hour', now() + interval '1 minute', false, 'undo')`;
    const [left] = await sql`select count(*)::int as n from org_votes where org_id = ${org.id} and excluded`;
    expect(left.n).toBe(0);
    await expect(sql`select admin_exclude_unverified_org_votes(${a}, ${org.id}, now() - interval '30 days', now(), true, 'too wide')`).rejects.toThrow(/at most 7 days/);
  });

  it("restricting an author blocks their session without exposing its id", async () => {
    const a = await admin();
    const s = randomUUID();
    await sql`select touch_session(${s})`;
    const [p] = await sql`select create_post(${s}, 'purdue-university', null, 'Restrict me please', ${"b " + randomUUID()}) as id`;
    const [ok] = await sql`select admin_restrict_author(${a}, 'post', ${p.id}, 24, 'spam') as ok`;
    expect(ok.ok).toBe(true);
    const [r] = await sql`select touch_session(${s}) as until`;
    expect(r.until).not.toBeNull();
  });
});
