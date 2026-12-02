// DEM-01 rules, run against the real migrations.
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { before, test } from "node:test";
import { database } from "./db.js";

let t: Awaited<ReturnType<typeof database>>;
const id = (n: number) => `00000000-0000-0000-0000-0000000000${String(n).padStart(2, "0")}`;
const [REG, SUP, ADMIN, DISTRICT, WORKER, OTHER, COUNSEL] = [1, 2, 3, 4, 5, 6, 7].map(id);

const call = async <T = any>(who: string | null, fn: string, args: object = {}) =>
  (await t.as<{ r: T }>(who, `select public.${fn}($1::jsonb) as r`, [JSON.stringify(args)]))[0].r;
const person = (over: object = {}) => ({ request_id: randomUUID(), name_en: "Nalla Siva Kumar", gender: "male", mobile: "9876543210", dob: "1990-05-14", consent_registration: "true", ...over });
const rejects = (p: Promise<unknown>, what: RegExp) => assert.rejects(p, what);

before(async () => {
  t = await database();
  await t.db.exec(`
    insert into centres values ('S12', 'A', 'A', 'Guntur'), ('S09', 'B', 'B', 'NTR');
    insert into auth.users select ('00000000-0000-0000-0000-0000000000' || lpad(n::text, 2, '0'))::uuid from generate_series(1, 7) n;
    insert into profiles (id, role, name_en, name_te, centre_code) values
      ('${REG}', 'registration', 'Reg', 'R', 'S12'), ('${SUP}', 'supervisor', 'Sup', 'S', 'S12'), ('${ADMIN}', 'admin', 'Adm', 'A', 'S12'),
      ('${DISTRICT}', 'district', 'Dist', 'D', 'S12'), ('${WORKER}', 'worker', 'W', 'W', 'S12'), ('${OTHER}', 'restricted', 'O', 'O', 'S09'),
      ('${COUNSEL}', 'counsellor', 'Counsellor', 'C', 'S12');
  `);
});

let first: string, second: string, caseId: number;

test("intake needs the configured fields and consent, and is idempotent", async () => {
  await rejects(call(REG, "register_person", person({ gender: "" })), /missing_fields:gender/);
  await rejects(call(REG, "register_person", person({ consent_registration: "false" })), /consent_required/);
  await rejects(call(REG, "register_person", person({ mobile: "123" })), /check constraint/);
  const body = person();
  const a = await call(REG, "register_person", body);
  const again = await call(REG, "register_person", body);
  assert.equal(a.id, again.id);
  assert.match(a.ref, /^WRK-\d{6}$/);
  assert.equal(a.matches, 0);
  first = a.id;
});

test("only desk roles can register; anonymous callers cannot", async () => {
  for (const who of [WORKER, ADMIN, OTHER, COUNSEL]) await rejects(call(who, "register_person", person()), /not_permitted/);
  await rejects(call(null, "register_person", person()), /permission denied/);
  await rejects(t.as(REG, "insert into persons (centre_code, name_en) values ('S12', 'Direct')"), /permission denied/);
  await rejects(t.as(REG, "select note('forged', null)"), /permission denied/);
});

test("a near-identical registration goes to duplicate review", async () => {
  const b = await call(REG, "register_person", person({ name_en: "Nalla Shiva Kumar" }));
  assert.equal(b.matches, 1);
  second = b.id;
  const unrelated = await call(REG, "register_person", person({ name_en: "Pothula Lakshmi", gender: "female", mobile: "9000000001", dob: "1985-01-02" }));
  assert.equal(unrelated.matches, 0);
  const cases = await call<any[]>(SUP, "list_duplicates");
  assert.equal(cases.length, 1);
  assert.deepEqual(cases[0].reasons, ["name", "mobile", "dob"]);
  caseId = cases[0].id;
  assert.equal((await call(REG, "get_person", { id: second })).person.status, "review");
});

test("a supervisor decides with a reason; linking can be reversed with history kept", async () => {
  await rejects(call(REG, "decide_duplicate", { case_id: caseId, decision: "linked", reason: "Same person" }), /not_permitted/);
  await rejects(call(SUP, "decide_duplicate", { case_id: caseId, decision: "linked", reason: "" }), /reason_required/);
  await rejects(call(SUP, "verify_person", { person_id: second }), /duplicate_open/);
  await call(SUP, "decide_duplicate", { case_id: caseId, decision: "linked", reason: "Same mobile and date of birth" });
  assert.equal((await call(SUP, "get_person", { id: second })).person.linked_to, first);
  await rejects(call(REG, "add_member", { person_id: second, name: "Someone", relation: "son" }), /record_linked/);
  await rejects(call(SUP, "decide_duplicate", { case_id: caseId, decision: "separate", reason: "Changed mind" }), /record_linked/);
  await call(SUP, "reverse_duplicate", { case_id: caseId, reason: "Two different brothers" });
  assert.equal((await call(SUP, "get_person", { id: second })).person.status, "review");
  await call(SUP, "decide_duplicate", { case_id: caseId, decision: "separate", reason: "Confirmed two people" });
  const after = await call(SUP, "get_person", { id: second });
  assert.equal(after.person.status, "provisional");
  assert.ok(after.history.some((h: any) => h.action === "duplicate.reversed" && h.by === "Sup"));
});

test("verification needs a supervisor-verified identity document", async () => {
  await rejects(call(SUP, "verify_person", { person_id: first }), /identity_not_verified/);
  await rejects(call(REG, "set_document", { person_id: first, kind: "identity", status: "verified" }), /not_permitted/);
  await call(REG, "set_document", { person_id: first, kind: "identity", status: "received" });
  await call(SUP, "set_document", { person_id: first, kind: "identity", status: "verified" });
  await rejects(call(REG, "set_document", { person_id: first, kind: "identity", status: "pending" }), /not_permitted/);
  await call(SUP, "verify_person", { person_id: first });
  assert.equal((await call(SUP, "get_person", { id: first })).person.status, "verified");
});

test("household and development plan", async () => {
  await call(REG, "add_member", { person_id: first, name: "Nalla Anitha", relation: "spouse", dob: "1992-03-01" });
  await call(REG, "add_member", { person_id: first, name: "Nalla Ravi", relation: "son", dob: "2016-07-09" });
  await rejects(call(COUNSEL, "add_plan_item", { person_id: first, goal: "Mason level 4", action: "Enrol for RPL", owner: "C", follow_up: "2000-01-01" }), /follow_up_past/);
  await call(COUNSEL, "add_plan_item", { person_id: first, goal: "Mason level 4", action: "Enrol for RPL", owner: "Counsellor", follow_up: "2099-01-01" });
  const full = await call(COUNSEL, "get_person", { id: first });
  assert.equal(full.members.length, 2);
  assert.equal(full.plan.length, 1);
  // The follow-up shows in the work queue of the person named as responsible, and nobody else's.
  const mine = await call<any[]>(COUNSEL, "list_follow_ups");
  assert.deepEqual(mine.map((i) => [i.goal, i.follow_up, i.overdue]), [["Mason level 4", "2099-01-01", false]]);
  assert.deepEqual(await call(REG, "list_follow_ups"), []);
  assert.deepEqual(await call(WORKER, "list_follow_ups"), []);
});

test("another centre sees nothing; a worker sees only their own record and not another adult's details", async () => {
  assert.equal(await call(OTHER, "get_person", { id: first }), null);
  assert.deepEqual(await call(OTHER, "list_persons"), []);
  await rejects(call(OTHER, "add_member", { person_id: first, name: "Xy", relation: "son" }), /not_permitted/);
  assert.equal(await call(WORKER, "get_person", {}), null);
  await t.db.query("update persons set user_id = $1 where id = $2", [WORKER, first]);
  const own = await call(WORKER, "get_person", {});
  assert.equal(own.person.id, first);
  assert.deepEqual(own.members.map((m: any) => m.name), ["Nalla Ravi"]);
  assert.equal(await call(WORKER, "get_person", { id: second }), null);
  assert.deepEqual(await call(WORKER, "list_duplicates"), []);
  assert.deepEqual(await call(DISTRICT, "list_persons"), []);
});

test("a worker changes only optional consent, and each choice is kept", async () => {
  await rejects(call(WORKER, "record_consent", { purpose: "registration", given: "false" }), /invalid_value/);
  await call(WORKER, "record_consent", { purpose: "notices", given: "true" });
  await call(WORKER, "record_consent", { purpose: "notices", given: "false" });
  const own = await call(WORKER, "get_person", {});
  assert.equal(own.consents.find((c: any) => c.purpose === "notices").given, false);
  assert.equal((await t.db.query("select * from consents where person_id = $1 and purpose = 'notices'", [first])).rows.length, 3);
});

test("only the Administrator changes rules, and a saved rule applies at once", async () => {
  await rejects(call(DISTRICT, "propose_intake_config", { duplicate_threshold: 95, required: [] }), /not_permitted/);
  await rejects(call(ADMIN, "propose_intake_config", { duplicate_threshold: 10, required: [] }), /invalid_value/);
  await rejects(call(ADMIN, "propose_intake_config", { duplicate_threshold: 95, required: ["password"] }), /invalid_value/);
  await call(ADMIN, "propose_intake_config", { duplicate_threshold: 100, required: ["gender", "mobile"] });
  await rejects(call(REG, "register_person", person({ name_en: "Gudise Ramana", mobile: "" })), /missing_fields:mobile/);
  // Name plus mobile scores below 100, so no review is raised any more.
  assert.equal((await call(REG, "register_person", person({ name_en: "Nalla Siva Kumari", dob: "1991-01-01" }))).matches, 0);
  const versions = (await call<any[]>(ADMIN, "list_config")).filter((v) => v.key === "intake");
  assert.deepEqual(versions.map((v) => v.status), ["active", "retired"]);
});

test("documents are uploaded or scanned, stored once, viewed only by the desk; the fee is recorded with the registration", async () => {
  const file = "data:image/svg+xml;base64,PHN2Zy8+";
  await rejects(call(WORKER, "attach_document", { person_id: first, kind: "address", data: file, file_name: "a.svg" }), /not_permitted/);
  await rejects(call(REG, "attach_document", { person_id: first, kind: "address", data: "data:text/html;base64,PGI+", file_name: "a.html" }), /invalid_value/);
  await call(REG, "attach_document", { person_id: first, kind: "address", data: file, file_name: "address-scan.svg", source: "scan" });
  const listed = await call<any[]>(REG, "list_document_files", { person_id: first });
  assert.deepEqual(listed.map((d) => [d.kind, d.source, d.mime]), [["address", "scan", "image/svg+xml"]]);
  assert.ok(!("content" in listed[0]));
  assert.equal((await call(REG, "get_document_file", { person_id: first, kind: "address" })).content, file);
  await rejects(call(COUNSEL, "get_document_file", { person_id: first, kind: "address" }), /not_permitted/);
  assert.equal((await call(REG, "get_person", { id: first })).documents.find((d: any) => d.kind === "address").status, "received");
  await call(SUP, "set_document", { person_id: first, kind: "address", status: "verified" });
  await rejects(call(REG, "attach_document", { person_id: first, kind: "address", data: file, file_name: "again.svg" }), /wrong_stage/);

  await rejects(call(REG, "record_payment", { person_id: first, fee_mode: "upi", fee_amount: "50", fee_reference: "" }), /missing_fields/);
  await call(REG, "record_payment", { person_id: first, fee_mode: "upi", fee_amount: "50", fee_reference: "UPI4381920" });
  const paid = await call<any[]>(REG, "list_payments", { person_id: first });
  assert.deepEqual(paid.map((x) => [x.amount, x.mode, x.reference]), [[50, "upi", "UPI4381920"]]);
  await rejects(call(COUNSEL, "record_payment", { person_id: first, fee_mode: "cash", fee_amount: "50", fee_reference: "R-1" }), /not_permitted/);
});

test("a worker asks for a service for a family member, and the worker list can be sorted by name", async () => {
  const kin = (await call(WORKER, "get_person", {})).members[0];
  await call(WORKER, "submit_service_request", { kind: "service", details: "Scholarship for my son", scheme: "Education scholarship", member_id: kin.id });
  const [req] = await call<any[]>(WORKER, "list_requests");
  assert.deepEqual([req.scheme, req.member_name], ["Education scholarship", kin.name]);
  await rejects(call(WORKER, "submit_service_request", { details: "Not my family", member_id: "00000000-0000-0000-0000-0000000000aa" }), /not_found/);
  const names = (await call<any[]>(REG, "list_persons", { sort: "name" })).map((x) => x.name_en);
  assert.deepEqual(names, [...names].sort((a, b) => a.toLowerCase().localeCompare(b.toLowerCase())));
});
