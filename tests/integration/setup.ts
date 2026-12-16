// Global setup: rebuilds the TEST database from migrations before integration tests.
// Never point TEST_DATABASE_URL at a real or shared database.
import { execFileSync } from "node:child_process";
import postgres from "postgres";

export default async function setup() {
  const url = process.env.TEST_DATABASE_URL;
  if (!url) return;
  if (!/localhost|127\.0\.0\.1/.test(url) || !/test/.test(url)) {
    throw new Error("TEST_DATABASE_URL must be a local database whose name contains 'test'.");
  }
  const sql = postgres(url, { max: 1, onnotice: () => {} });
  await sql.unsafe(`
    drop schema if exists public cascade; create schema public;
    do $$ begin
      if not exists (select 1 from pg_roles where rolname = 'anon') then create role anon nologin; end if;
      if not exists (select 1 from pg_roles where rolname = 'authenticated') then create role authenticated nologin; end if;
    end $$;
    grant usage on schema public to anon, authenticated;
    alter default privileges in schema public grant all on tables to anon, authenticated;`);
  await sql.end();
  execFileSync("node", ["scripts/migrate.mjs"], { env: { ...process.env, DATABASE_URL: url }, stdio: "inherit" });
  execFileSync("node", ["scripts/seed.mts", "--fixtures"], { env: { ...process.env, DATABASE_URL: url, APP_ENV: "test" }, stdio: "inherit" });
}
