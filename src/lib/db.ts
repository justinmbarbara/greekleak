import "server-only";
import postgres from "postgres";

// One pooled client per server instance. DATABASE_URL is server-only.
// For Supabase's transaction pooler (port 6543), prepared statements must be off.
const globalForDb = globalThis as unknown as { __glSql?: postgres.Sql };

export function db(): postgres.Sql {
  if (globalForDb.__glSql) return globalForDb.__glSql;
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is not configured.");
  globalForDb.__glSql = postgres(url, {
    max: Number(process.env.DATABASE_POOL_MAX ?? 5),
    prepare: !url.includes(":6543"),
    // Encrypt traffic to any non-local database (Supabase accepts plaintext unless "Enforce SSL" is on).
    ssl: isLocal(url) ? false : "require",
    idle_timeout: 20,
    onnotice: () => {},
    types: { bigint: postgres.BigInt },
  });
  return globalForDb.__glSql;
}

function isLocal(url: string): boolean {
  try {
    return ["localhost", "127.0.0.1", "::1", "[::1]"].includes(new URL(url).hostname);
  } catch {
    return false;
  }
}

/** Postgres error codes raised by our SQL functions. */
export const DbErrors = {
  notFound: "P0002",
  duplicate: "P0003",
  locked: "P0004",
} as const;

export function pgCode(e: unknown): string | undefined {
  return typeof e === "object" && e !== null && "code" in e ? String((e as { code: unknown }).code) : undefined;
}
