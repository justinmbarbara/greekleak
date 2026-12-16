import "server-only";
import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";
import { isDeployed } from "./env";

export type LimitResult = { success: boolean; retryAfterS: number };

type Rule = { max: number; windowS: number };

/**
 * Distributed limits. Uses Upstash Redis when configured; otherwise an
 * in-process fallback that is only adequate for local development.
 * Keys are session ids or keyed IP hashes, never raw IPs.
 */
export const RULES = {
  "post:session:burst": { max: 2, windowS: 60 },
  "post:ip": { max: 30, windowS: 3600 },
  "comment:session:burst": { max: 6, windowS: 60 },
  "comment:ip": { max: 150, windowS: 3600 },
  "vote:session:burst": { max: 40, windowS: 60 },
  "vote:ip": { max: 800, windowS: 600 },
  "report:ip": { max: 60, windowS: 3600 },
  "search:session": { max: 20, windowS: 60 },
  "search:ip": { max: 120, windowS: 60 },
  "adclick:session": { max: 1, windowS: 86400 },
  "admin:login:ip": { max: 10, windowS: 900 },
} as const satisfies Record<string, Rule>;

export type RuleName = keyof typeof RULES;

let redis: Redis | null | undefined;
const limiters = new Map<string, Ratelimit>();
let warned = false;

function getRedis(): Redis | null {
  if (redis !== undefined) return redis;
  // UPSTASH_* when set by hand; KV_* when added through the Vercel Marketplace.
  const url = process.env.UPSTASH_REDIS_REST_URL ?? process.env.KV_REST_API_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN ?? process.env.KV_REST_API_TOKEN;
  redis = url && token ? new Redis({ url, token }) : null;
  if (!redis && isDeployed() && !warned) {
    warned = true;
    console.warn("Upstash REST URL/token not set (UPSTASH_REDIS_REST_* or KV_REST_API_*): rate limits are per-instance only. Configure Upstash before launch.");
  }
  return redis;
}

// --- in-memory fallback (fixed window) ---
const memory = new Map<string, { count: number; resetAt: number }>();
export function memoryLimit(key: string, rule: Rule, now = Date.now()): LimitResult {
  const cur = memory.get(key);
  if (!cur || cur.resetAt <= now) {
    memory.set(key, { count: 1, resetAt: now + rule.windowS * 1000 });
    if (memory.size > 50_000) for (const [k, v] of memory) if (v.resetAt <= now) memory.delete(k);
    return { success: true, retryAfterS: 0 };
  }
  cur.count += 1;
  return cur.count <= rule.max ? { success: true, retryAfterS: 0 } : { success: false, retryAfterS: Math.ceil((cur.resetAt - now) / 1000) };
}

export async function limit(name: RuleName, subject: string): Promise<LimitResult> {
  const rule: Rule = RULES[name];
  const key = `${name}:${subject}`;
  const r = getRedis();
  if (!r) return memoryLimit(key, rule);
  let rl = limiters.get(name);
  if (!rl) {
    rl = new Ratelimit({ redis: r, limiter: Ratelimit.slidingWindow(rule.max, `${rule.windowS} s`), prefix: "gl", analytics: false });
    limiters.set(name, rl);
  }
  try {
    const res = await rl.limit(key);
    return { success: res.success, retryAfterS: Math.max(0, Math.ceil((res.reset - Date.now()) / 1000)) };
  } catch {
    // Redis outage: fall back locally rather than taking the site down.
    return memoryLimit(key, rule);
  }
}

/** Checks several rules; fails if any is exceeded. */
export async function limitAll(checks: Array<[RuleName, string]>): Promise<LimitResult> {
  const results = await Promise.all(checks.map(([n, s]) => limit(n, s)));
  const failed = results.filter((r) => !r.success);
  return failed.length ? { success: false, retryAfterS: Math.max(...failed.map((f) => f.retryAfterS)) } : { success: true, retryAfterS: 0 };
}
