// Runs the real migration in an in-process PostgreSQL, with a minimal stand-in for Supabase's auth schema.
import assert from "node:assert/strict";
import { before, test } from "node:test";
import { database } from "./db.js";

let db: Awaited<ReturnType<typeof database>>["db"];
let as: Awaited<ReturnType<typeof database>>["as"];
const WORKER = "00000000-0000-0000-0000-000000000001";
const ADMIN = "00000000-0000-0000-0000-000000000002";
const STRANGER = "00000000-0000-0000-0000-000000000003";

before(async () => {
  ({ db, as } = await database());
  await db.exec(`
    insert into auth.users values ('${WORKER}'), ('${ADMIN}'), ('${STRANGER}');
    insert into centres values ('S12', 'A', 'A', 'Guntur');
    insert into profiles (id, role, name_en, name_te) values ('${WORKER}', 'worker', 'W', 'W'), ('${ADMIN}', 'admin', 'A', 'A');
  `);
});

test("a user reads only their own profile; the administrator reads all", async () => {
  assert.deepEqual(await as(WORKER, "select id from profiles"), [{ id: WORKER }]);
  assert.equal((await as(ADMIN, "select id from profiles")).length, 2);
});

test("anonymous callers and signed-in users without a profile get nothing", async () => {
  await assert.rejects(as(null, "select * from profiles"), /permission denied/);
  assert.deepEqual(await as(STRANGER, "select * from centres"), []);
  await assert.rejects(as(STRANGER, "insert into audit_log (action) values ('x')"), /row-level security/);
});

test("nobody can change their own role", async () => {
  await assert.rejects(as(WORKER, `update profiles set role = 'admin' where id = '${WORKER}'`), /permission denied/);
});

test("the audit log is append-only and cannot name another actor", async () => {
  await as(WORKER, "insert into audit_log (action) values ('signed_in')");
  await assert.rejects(as(WORKER, `insert into audit_log (actor, action) values ('${ADMIN}', 'x')`), /permission denied/);
  await assert.rejects(as(WORKER, "update audit_log set action = 'y'"), /permission denied/);
  await assert.rejects(as(ADMIN, "delete from audit_log"), /permission denied/);
  assert.equal((await as(ADMIN, "select * from audit_log")).length, 1);
});

test("the setup key can write centres and accounts, and nothing in the audit log", async () => {
  await db.exec("set role service_role");
  try {
    await db.query("insert into centres values ('S09', 'B', 'B', 'NTR') on conflict (code) do update set name_en = excluded.name_en");
    await db.query(`insert into profiles (id, role, name_en, name_te) values ('${STRANGER}', 'worker', 'S', 'S') on conflict (id) do update set name_en = 'S'`);
    await assert.rejects(db.query("delete from audit_log"), /permission denied/);
  } finally {
    await db.exec("reset role");
  }
});

test("the setup key can create the worker's register entry", async () => {
  await db.exec("set role service_role");
  try {
    const { rows } = await db.query<{ id: string }>("insert into persons (centre_code, name_en) values ('S12', 'Setup Entry') returning id");
    await db.query(`insert into household_members (person_id, name, relation) values ('${rows[0].id}', 'Member', 'son')`);
    await db.query(`insert into documents (person_id, kind, status) values ('${rows[0].id}', 'photo', 'verified')`);
    assert.equal((await db.query("select id from persons where user_id is null")).rows.length, 1);
  } finally {
    await db.exec("reset role");
  }
});
