// An in-process PostgreSQL with a minimal stand-in for Supabase's roles and auth schema, with every migration applied.
import { readdirSync, readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pg_trgm } from "@electric-sql/pglite/contrib/pg_trgm";

export async function database() {
  const db = new PGlite({ extensions: { pg_trgm } });
  await db.exec(`
    create role anon; create role authenticated; create role service_role bypassrls;
    create schema auth;
    create table auth.users (id uuid primary key);
    create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('test.uid', true), '')::uuid $$;
    grant usage on schema auth, public to anon, authenticated;
    grant execute on function auth.uid() to anon, authenticated;
  `);
  const dir = new URL("../../supabase/migrations/", import.meta.url);
  for (const file of readdirSync(dir).sort()) await db.exec(readFileSync(new URL(file, dir), "utf8"));

  /** Runs one query as a signed-in user, or as an anonymous caller when id is null. */
  async function as<T = Record<string, unknown>>(id: string | null, sql: string, params: unknown[] = []) {
    await db.exec(`set role ${id ? "authenticated" : "anon"}; select set_config('test.uid', '${id ?? ""}', false)`);
    try { return (await db.query<T>(sql, params)).rows; } finally { await db.exec("reset role"); }
  }
  return { db, as };
}
