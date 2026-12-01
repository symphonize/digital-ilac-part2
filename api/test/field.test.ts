// DEM-02 and correction rules, run against the real migrations.
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { before, test } from "node:test";
import { database } from "./db.js";

let t: Awaited<ReturnType<typeof database>>;
const id = (n: number) => `00000000-0000-0000-0000-0000000000${String(n).padStart(2, "0")}`;
const [REG, SUP, ADMIN, DISTRICT, WORKER, OTHER] = [1, 2, 3, 4, 5, 6].map(id);
const call = async <T = any>(who: string | null, fn: string, args: object = {}) =>
  (await t.as<{ r: T }>(who, `select public.${fn}($1::jsonb) as r`, [JSON.stringify(args)]))[0].r;
let site: string, person: string;

before(async () => {
  t = await database();
  await t.db.exec(`
    insert into centres values ('S12', 'A', 'A', 'Guntur'), ('S09', 'B', 'B', 'NTR');
    insert into auth.users select ('00000000-0000-0000-0000-0000000000' || lpad(n::text, 2, '0'))::uuid from generate_series(1, 6) n;
    insert into profiles (id, role, name_en, name_te, centre_code) values
      ('${REG}', 'registration', 'Reg', 'R', 'S12'), ('${SUP}', 'supervisor', 'Sup', 'S', 'S12'), ('${ADMIN}', 'admin', 'Adm', 'A', 'S12'),
      ('${DISTRICT}', 'district', 'Dist', 'D', 'S12'), ('${WORKER}', 'worker', 'W', 'W', 'S12'), ('${OTHER}', 'restricted', 'O', 'O', 'S09');
  `);
  person = (await t.db.query<{ id: string }>(`insert into persons (centre_code, user_id, name_en, mobile) values ('S12', '${WORKER}', 'Nalla Siva Kumar', '9848012345') returning id`)).rows[0].id;
  await call(REG, "add_worksite", { name: "Block C works", employer: "Sri Constructions", address: "Mangalagiri" });
  site = (await call<any[]>(REG, "list_worksites"))[0].id;
});

const record = (over: object = {}) => ({ id: randomUUID(), worksite_id: site, kind: "attendance", entry_mode: "device", activity: "Masonry", workers_present: "12", captured_at: new Date().toISOString(), ...over });
let first: ReturnType<typeof record>;

test("a record sent twice is stored once; changed content under the same number is refused", async () => {
  first = record();
  const a = await call(REG, "submit_field_record", first);
  const b = await call(REG, "submit_field_record", first);
  assert.equal(a.status, "recorded");
  assert.deepEqual([b.ref, b.repeat], [a.ref, true]);
  await assert.rejects(call(REG, "submit_field_record", { ...first, workers_present: "40" }), /changed_record/);
  assert.equal((await call<any[]>(REG, "list_field_records")).length, 1);
});

test("a paper entry for the same day is held as a conflict and a supervisor decides", async () => {
  const paper = record({ entry_mode: "paper", workers_present: "14" });
  assert.equal((await call(REG, "submit_field_record", paper)).status, "conflict");
  const held = (await call<any[]>(SUP, "list_field_records")).find((r) => r.id === paper.id);
  assert.equal(held.other.workers_present, 12);
  await assert.rejects(call(REG, "resolve_field_conflict", { record_id: paper.id, decision: "discard", reason: "Same visit" }), /not_permitted/);
  await assert.rejects(call(SUP, "resolve_field_conflict", { record_id: paper.id, decision: "discard", reason: "" }), /reason_required/);
  await call(SUP, "resolve_field_conflict", { record_id: paper.id, decision: "replace", reason: "Paper sheet is signed" });
  const after = await call<any[]>(SUP, "list_field_records");
  assert.equal(after.find((r) => r.id === paper.id).status, "recorded");
  assert.equal(after.find((r) => r.id === first.id).status, "discarded");
});

test("permissions, centre and input are checked when the record arrives", async () => {
  for (const who of [SUP, ADMIN, WORKER, OTHER]) await assert.rejects(call(who, "submit_field_record", record()), /not_permitted/);
  await assert.rejects(call(REG, "submit_field_record", record({ worksite_id: randomUUID() })), /not_found/);
  await assert.rejects(call(REG, "submit_field_record", record({ worker_ref: "WRK-999999" })), /unknown_worker/);
  await assert.rejects(call(REG, "submit_field_record", record({ captured_at: "2099-01-01T00:00:00Z" })), /invalid_value/);
  assert.deepEqual(await call(OTHER, "list_field_records"), []);
});

test("new capture rules apply after approval, and the refused record can be completed and sent", async () => {
  await call(ADMIN, "propose_field_config", { required: ["activity", "notes"] });
  const draft = (await call<any[]>(DISTRICT, "list_config")).find((c) => c.key === "field" && c.status === "draft");
  await call(DISTRICT, "decide_config", { config_id: draft.id, decision: "active", reason: "Notes needed" });
  const late = record({ kind: "visit" });
  await assert.rejects(call(REG, "submit_field_record", late), /missing_fields:notes/);
  assert.equal((await call(REG, "submit_field_record", { ...late, notes: "Checked shelter" })).status, "recorded");
  const versions = await call<any[]>(ADMIN, "list_config");
  assert.equal(versions.filter((c) => c.status === "active").length, 2);
});

test("a worker asks for a correction and only a supervisor applies it", async () => {
  await assert.rejects(call(WORKER, "request_correction", { field: "mobile", new_value: "123", reason: "New number" }), /invalid_value/);
  await call(WORKER, "request_correction", { field: "mobile", new_value: "9000011111", reason: "New number" });
  await assert.rejects(call(WORKER, "request_correction", { field: "mobile", new_value: "9000022222", reason: "Again" }), /duplicate key/);
  const [open] = await call<any[]>(SUP, "list_corrections");
  assert.equal(open.current, "9848012345");
  await assert.rejects(call(REG, "decide_correction", { correction_id: open.id, decision: "approved", reason: "Checked phone" }), /not_permitted/);
  await call(SUP, "decide_correction", { correction_id: open.id, decision: "approved", reason: "Checked phone" });
  const own = await call(WORKER, "get_person", {});
  assert.equal(own.person.mobile, "9000011111");
  assert.equal(own.centre.name_en, "A");
  assert.equal(own.corrections[0].status, "approved");
  assert.deepEqual(await call(OTHER, "list_corrections"), []);
  assert.equal(await call(OTHER, "get_person", { id: person }), null);
});
