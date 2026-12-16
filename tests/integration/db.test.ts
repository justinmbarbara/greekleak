import { afterAll, beforeAll, describe, expect, it } from "vitest";
import postgres from "postgres";
import { randomUUID } from "node:crypto";

const sql = postgres(process.env.TEST_DATABASE_URL!, { max: 20, onnotice: () => {} });
let postId: string;
let lockedPostId: string;

async function session() {
  const id = randomUUID();
  await sql`select touch_session(${id})`;
  return id;
}
async function vote(target: string, id: string, s: string, v: number) {
  const [r] = await sql`select * from cast_vote(${target}, ${id}, ${s}, ${v}::smallint)`;
  return r;
}
async function tally(id: string) {
  const [p] = await sql`select upvotes, downvotes from posts where id = ${id}`;
  const [v] = await sql`select count(*) filter (where value = 1)::int as up, count(*) filter (where value = -1)::int as down
                        from post_votes where post_id = ${id}`;
  return { counters: { up: p.upvotes, down: p.downvotes }, rows: { up: v.up, down: v.down } };
}

beforeAll(async () => {
  const s = await session();
  const [a] = await sql`select create_post(${s}, 'purdue-university', null, 'Integration test post', ${"body " + randomUUID()}) as id`;
  postId = String(a.id);
  const [b] = await sql`select create_post(${s}, 'purdue-university', null, 'Locked integration post', ${"body " + randomUUID()}) as id`;
  lockedPostId = String(b.id);
  await sql`update posts set locked = true where id = ${lockedPostId}`;
});
afterAll(() => sql.end());

describe("voting", () => {
  it("up, change to down, and clear", async () => {
    const s = await session();
    expect(await vote("post", postId, s, 1)).toMatchObject({ value: 1 });
    const t1 = await tally(postId);
    await vote("post", postId, s, -1);
    const t2 = await tally(postId);
    expect(t2.counters.up).toBe(t1.counters.up - 1);
    expect(t2.counters.down).toBe(t1.counters.down + 1);
    await vote("post", postId, s, 0);
    const t3 = await tally(postId);
    expect(t3.counters.down).toBe(t2.counters.down - 1);
    expect(t3.counters).toEqual(t3.rows);
  });

  it("50 concurrent duplicate upvotes from one session count once", async () => {
    const before = await tally(postId);
    const s = await session();
    await Promise.all(Array.from({ length: 50 }, () => vote("post", postId, s, 1)));
    const after = await tally(postId);
    expect(after.counters.up).toBe(before.counters.up + 1);
    expect(after.counters).toEqual(after.rows);
  });

  it("100 sessions voting concurrently never corrupts totals", async () => {
    const before = await tally(postId);
    const sessions = await Promise.all(Array.from({ length: 100 }, session));
    await Promise.all(sessions.map((s) => vote("post", postId, s, 1)));
    const after = await tally(postId);
    expect(after.counters.up).toBe(before.counters.up + 100);
    expect(after.counters).toEqual(after.rows);
  });

  it("random concurrent toggling keeps counters equal to vote rows", async () => {
    const sessions = await Promise.all(Array.from({ length: 20 }, session));
    const ops = sessions.flatMap((s) => Array.from({ length: 10 }, () => vote("post", postId, s, [-1, 0, 1][Math.floor(Math.random() * 3)])));
    await Promise.all(ops);
    const t = await tally(postId);
    expect(t.counters).toEqual(t.rows);
  });

  it("works the same for comments and organizations", async () => {
    const s = await session();
    const [c] = await sql`select create_comment(${s}, ${postId}, null, ${"reply " + randomUUID()}) as id`;
    const sessions = await Promise.all(Array.from({ length: 25 }, session));
    await Promise.all(sessions.map((x) => vote("comment", String(c.id), x, -1)));
    const [cc] = await sql`select downvotes from comments where id = ${c.id}`;
    expect(cc.downvotes).toBe(25);

    const [org] = await sql`select id, upvotes from organizations where verified limit 1`;
    await Promise.all(sessions.map((x) => vote("org", String(org.id), x, 1)));
    await Promise.all(sessions.map((x) => vote("org", String(org.id), x, 1))); // replays
    const [o2] = await sql`select upvotes from organizations where id = ${org.id}`;
    expect(o2.upvotes).toBe(org.upvotes + 25);
  });

  it("rejects invalid values and missing targets", async () => {
    const s = await session();
    await expect(vote("post", postId, s, 5)).rejects.toThrow(/invalid vote value/);
    await expect(vote("post", "999999999", s, 1)).rejects.toMatchObject({ code: "P0002" });
    await expect(vote("nope", postId, s, 1)).rejects.toThrow(/invalid vote target/);
  });
});

describe("content", () => {
  it("rejects a replayed duplicate post on the same board", async () => {
    const s = await session();
    const body = "same body " + randomUUID();
    await sql`select create_post(${s}, 'purdue-university', null, 'Duplicate check', ${body})`;
    const s2 = await session();
    await expect(sql`select create_post(${s2}, 'purdue-university', null, 'Duplicate  CHECK', ${body})`).rejects.toMatchObject({ code: "P0003" });
  });

  it("rejects concurrent replays of the same post (only one lands)", async () => {
    const s = await session();
    const body = "race " + randomUUID();
    const results = await Promise.allSettled(
      Array.from({ length: 10 }, () => sql`select create_post(${s}, 'purdue-university', null, 'Race title', ${body})`),
    );
    expect(results.filter((r) => r.status === "fulfilled")).toHaveLength(1);
  });

  it("rejects a replayed reply from the same session", async () => {
    const s = await session();
    const body = "dupe reply " + randomUUID();
    await sql`select create_comment(${s}, ${postId}, null, ${body})`;
    await expect(sql`select create_comment(${s}, ${postId}, null, ${body})`).rejects.toMatchObject({ code: "P0003" });
  });

  it("blocks replies on locked posts and cross-post parents", async () => {
    const s = await session();
    await expect(sql`select create_comment(${s}, ${lockedPostId}, null, 'hello')`).rejects.toMatchObject({ code: "P0004" });
    const [c] = await sql`select id from comments where post_id <> ${postId} limit 1`;
    await expect(sql`select create_comment(${s}, ${postId}, ${c.id}, 'cross')`).rejects.toMatchObject({ code: "P0002" });
  });

  it("keeps comment_count in sync", async () => {
    const [p] = await sql`select comment_count from posts where id = ${postId}`;
    const [n] = await sql`select count(*)::int as n from comments where post_id = ${postId} and status = 'visible'`;
    expect(p.comment_count).toBe(n.n);
  });

  it("enforces length limits in the database too", async () => {
    const s = await session();
    await expect(sql`select create_post(${s}, 'purdue-university', null, 'Hi', 'x')`).rejects.toThrow(/check constraint/);
  });

  it("stores one report per session per target", async () => {
    const s = await session();
    await sql`select create_report(${s}, 'post', ${postId}, 'spam', '')`;
    await sql`select create_report(${s}, 'post', ${postId}, 'spam', '')`;
    const [r] = await sql`select count(*)::int as n from reports where post_id = ${postId} and session_id = ${s}`;
    expect(r.n).toBe(1);
  });
});

describe("database authorization", () => {
  it("public API roles can't read or write any table or call functions", async () => {
    for (const role of ["anon", "authenticated"]) {
      await expect(
        sql.begin(async (tx) => {
          await tx.unsafe(`set local role ${role}`);
          return tx`select * from posts limit 1`;
        }),
      ).rejects.toThrow(/permission denied/);
      await expect(
        sql.begin(async (tx) => {
          await tx.unsafe(`set local role ${role}`);
          return tx`select * from anon_sessions limit 1`;
        }),
      ).rejects.toThrow(/permission denied/);
      await expect(
        sql.begin(async (tx) => {
          await tx.unsafe(`set local role ${role}`);
          return tx`select * from cast_vote('post', ${postId}, ${randomUUID()}, 1::smallint)`;
        }),
      ).rejects.toThrow(/permission denied/);
    }
  });

  it("every public table has row-level security enabled", async () => {
    const rows = await sql`select relname from pg_class c join pg_namespace n on n.oid = c.relnamespace
                           where n.nspname = 'public' and c.relkind = 'r' and not c.relrowsecurity`;
    expect(rows.map((r) => r.relname)).toEqual([]);
  });
});
