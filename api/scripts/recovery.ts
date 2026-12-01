// Run from the api folder: npm run recovery
// Exports the project's tables with the server-only key, restores them into a separate in-process
// PostgreSQL, saves the export under backups/ and records the result for the Recovery evidence page.
import { createClient } from "@supabase/supabase-js";
import { execSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { rehearse } from "../src/recovery.js";
import { database } from "../test/db.js";

const { SUPABASE_URL: url, SUPABASE_SERVICE_ROLE_KEY: key } = process.env;
if (!url || !key) throw new Error("SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are needed (read from web/.env.local)");
const source = createClient(url, key, { auth: { persistSession: false } });
const dump: Record<string, unknown[]> = {};

const { db } = await database();
const results = await rehearse(db, async (table) => {
  const all: Record<string, unknown>[] = [];
  for (let from = 0; ; from += 1000) {
    const { data, error } = await source.from(table).select("*").range(from, from + 999);
    if (error) throw new Error(`${table}: ${error.message}`);
    all.push(...data);
    if (data.length < 1000) break;
  }
  dump[table] = all;
  return all;
});

let build = "unknown";
try { build = execSync("git describe --always --dirty", { encoding: "utf8" }).trim(); } catch {}
const at = new Date().toISOString();
mkdirSync(new URL("../../backups/", import.meta.url), { recursive: true });
writeFileSync(new URL(`../../backups/export-${at.replaceAll(":", "-")}.json`, import.meta.url), JSON.stringify({ at, build, tables: dump }));
const ok = results.every((r) => r.match);
const { error } = await source.from("recovery_runs").insert({ build, source: "Table export restored into a separate PostgreSQL", tables: results, ok });
if (error) throw new Error(`Could not record the result: ${error.message}`);
console.table(results);
console.log(ok ? "Restored copy matches the export." : "Restored copy differs. See the table above.");
process.exitCode = ok ? 0 : 1;
