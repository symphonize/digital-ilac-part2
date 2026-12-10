// Recovery rehearsal: export every table, restore into a separate empty PostgreSQL built from the
// versioned migrations, and compare what came back with what was exported.
import type { PGlite } from "@electric-sql/pglite";

export type TableResult = { table: string; rows: number; restored: number; match: boolean };

/** Compares rows regardless of order and of how a time was written. */
function fingerprint(rows: object[]) {
  const plain = (v: unknown): unknown =>
    Array.isArray(v) ? v.map(plain)
    : v && typeof v === "object" ? Object.fromEntries(Object.keys(v).sort().map((k) => [k, plain((v as Record<string, unknown>)[k])]))
    : typeof v === "string" && /^\d{4}-\d\d-\d\dT\d\d:\d\d/.test(v) ? new Date(v).toISOString() : v;
  return rows.map((r) => JSON.stringify(plain(r))).sort().join("\n");
}

export async function rehearse(target: PGlite, exportTable: (table: string) => Promise<Record<string, unknown>[]>): Promise<TableResult[]> {
  const { rows: tables } = await target.query<{ table_name: string }>(
    // bocw_key is the secret behind the Aadhaar matching codes. It is kept out of exports and must be backed up with the other secrets.
    "select table_name from information_schema.tables where table_schema = 'public' and table_type = 'BASE TABLE' and table_name <> 'bocw_key' order by table_name");
  const exported = new Map<string, Record<string, unknown>[]>();
  for (const { table_name } of tables) exported.set(table_name, await exportTable(table_name));
  // Replica mode loads rows as they were, without re-running triggers or foreign key checks.
  await target.exec("set session_replication_role = replica; set timezone = 'UTC'");
  const results: TableResult[] = [];
  for (const [table, rows] of exported) {
    await target.exec(`delete from public.${table}`);
    if (rows.length) await target.query(`insert into public.${table} overriding system value select * from jsonb_populate_recordset(null::public.${table}, $1::jsonb)`, [JSON.stringify(rows)]);
    const back = (await target.query<{ r: Record<string, unknown> }>(`select to_jsonb(x) as r from public.${table} x`)).rows.map((x) => x.r);
    results.push({ table, rows: rows.length, restored: back.length, match: fingerprint(rows) === fingerprint(back) });
  }
  await target.exec("set session_replication_role = origin");
  // shortcut: number sequences are not carried over; use pg_dump/pg_restore before putting a restored copy into service.
  return results;
}
