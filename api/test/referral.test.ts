// DEM-03 rules, run against the real migrations.
import assert from "node:assert/strict";
import { before, test } from "node:test";
import { database } from "./db.js";

let t: Awaited<ReturnType<typeof database>>;
const id = (n: number) => `00000000-0000-0000-0000-0000000000${String(n).padStart(2, "0")}`;
const [FAC, SUP, ADMIN, DISTRICT, WORKER, DEPT, OTHERDEPT, FARDISTRICT, REG] = [1, 2, 3, 4, 5, 6, 7, 8, 9].map(id);
const call = async <T = any>(who: string | null, fn: string, args: object = {}) =>
  (await t.as<{ r: T }>(who, `select public.${fn}($1::jsonb) as r`, [JSON.stringify(args)]))[0].r;
const no = (p: Promise<unknown>, what: RegExp) => assert.rejects(p, what);
let person: string, referral: string;
const get = (who = FAC) => call(who, "get_referral", { id: referral });
const days = (a: string, b: string) => Math.round((Date.parse(a) - Date.parse(b)) / 86_400_000);

before(async () => {
  t = await database();
  await t.db.exec(`
    insert into centres values ('S12', 'A', 'A', 'Guntur'), ('S09', 'B', 'B', 'NTR');
    insert into auth.users select ('00000000-0000-0000-0000-0000000000' || lpad(n::text, 2, '0'))::uuid from generate_series(1, 9) n;
    insert into profiles (id, role, name_en, name_te, centre_code, district, department) values
      ('${FAC}', 'facilitation', 'Fac', 'F', 'S12', 'Guntur', null), ('${SUP}', 'supervisor', 'Sup', 'S', 'S12', 'Guntur', null),
      ('${ADMIN}', 'admin', 'Adm', 'A', 'S12', 'Guntur', null), ('${DISTRICT}', 'district', 'Dist', 'D', 'S12', 'Guntur', null),
      ('${WORKER}', 'worker', 'W', 'W', 'S12', 'Guntur', null), ('${DEPT}', 'department', 'Dept', 'D', 'S12', 'Guntur', 'labour'),
      ('${OTHERDEPT}', 'department', 'Edu', 'E', 'S12', 'Guntur', 'education'), ('${FARDISTRICT}', 'district', 'Far', 'F', 'S09', 'NTR', null),
      ('${REG}', 'registration', 'Reg', 'R', 'S12', 'Guntur', null);
  `);
  person = (await t.db.query<{ id: string }>(`insert into persons (centre_code, user_id, name_en) values ('S12', '${WORKER}', 'Nalla Siva Kumar') returning id`)).rows[0].id;
});

test("a worker's request becomes a referral only with consent to share", async () => {
  await call(WORKER, "submit_service_request", { kind: "service", details: "Need welfare scheme help" });
  const [request] = await call<any[]>(FAC, "list_requests");
  const args = { request_id: request.id, department: "labour", scheme: "Accident relief", need: "Relief application" };
  await no(call(REG, "create_referral", args), /not_permitted/);
  await no(call(FAC, "create_referral", args), /referral_consent/);
  const made = await call(FAC, "create_referral", { ...args, consent: "true" });
  referral = made.id;
  assert.match(made.ref, /^REF-/);
  await no(call(FAC, "create_referral", args), /already_decided/);
  const r = await get();
  assert.equal(days(r.due_at, r.clock_start), 15);
  assert.equal((await call<any[]>(WORKER, "list_requests"))[0].status, "referred");
});

test("only the assigned department, own district and own centre see it", async () => {
  for (const who of [DEPT, DISTRICT, SUP, WORKER]) assert.equal((await call<any[]>(who, "list_referrals")).length, 1);
  for (const who of [OTHERDEPT, FARDISTRICT, ADMIN, REG]) assert.deepEqual(await call(who, "list_referrals"), []);
  await no(call(OTHERDEPT, "department_action", { referral_id: referral, action_taken: "acknowledge", ack_reference: "A-1" }), /not_found/);
  assert.deepEqual((await get(WORKER)).events, []);
  await no(t.as(FAC, "update referrals set status = 'closed'"), /permission denied/);
});

test("deficiency pauses the clock and resubmission moves the due date by the paused time", async () => {
  await call(DEPT, "department_action", { referral_id: referral, action_taken: "acknowledge", ack_reference: "LAB/22" });
  await no(call(DEPT, "department_action", { referral_id: referral, action_taken: "return", note: "" }), /reason_required/);
  await call(DEPT, "department_action", { referral_id: referral, action_taken: "return", note: "Bank passbook missing" });
  await t.db.exec("update referrals set paused_at = now() - interval '3 days'");
  const before = await get();
  await call(FAC, "resubmit_referral", { referral_id: referral, note: "Passbook attached" });
  const after = await get();
  assert.equal(days(after.due_at, before.due_at), 3);
  assert.equal(after.status, "submitted");
});

test("manual route keeps the clock and records the acknowledgement", async () => {
  const before = await get();
  await no(call(FAC, "record_manual_route", { referral_id: referral, dispatch_method: "post" }), /missing_fields/);
  await call(FAC, "record_manual_route", { referral_id: referral, dispatch_method: "post", dispatch_reference: "RP123", ack_reference: "LAB/22A" });
  const r = await get();
  assert.deepEqual([r.channel, r.status, r.due_at], ["manual", "acknowledged", before.due_at]);
});

test("a changed clock rule recalculates the due date, and an overdue referral escalates to the district", async () => {
  await t.db.exec("update referrals set clock_start = now() - interval '10 days'");
  assert.equal((await get()).sla_days, 15);
  await call(ADMIN, "propose_referral_config", { sla_days: 5 });
  const r = await get();
  assert.equal(r.sla_days, 5);
  assert.equal(r.overdue, true);
  assert.equal(days(r.due_at, r.clock_start), 8);
  assert.ok(r.events.some((e: any) => e.action === "clock_recalculated" && e.note === "15 → 5"));
  await no(call(DISTRICT, "assign_follow_up", { referral_id: referral, owner: "Officer", note: "Call today" }), /wrong_stage/);
  await call(FAC, "escalate_referral", { referral_id: referral, note: "No decision after due date" });
  await call(DISTRICT, "assign_follow_up", { referral_id: referral, owner: "Peddinti Rajani", note: "Decide this week" });
  assert.equal((await get(DISTRICT)).follow_up_owner, "Peddinti Rajani");
});

test("closure needs a decision, evidence and a different person; reopening starts a new clock", async () => {
  await no(call(FAC, "request_closure", { referral_id: referral, evidence: "Paid" }), /wrong_stage/);
  await call(DEPT, "department_action", { referral_id: referral, action_taken: "decide", outcome: "approved", note: "Relief sanctioned", evidence: "Order 45" });
  assert.equal((await get()).overdue, false);
  await call(FAC, "request_closure", { referral_id: referral, evidence: "Credit shown in passbook" });
  await no(call(FAC, "verify_closure", { referral_id: referral, decision: "close", note: "Checked" }), /not_permitted/);
  await call(SUP, "verify_closure", { referral_id: referral, decision: "return", note: "Entry not visible" });
  await call(FAC, "request_closure", { referral_id: referral, evidence: "Stamped passbook copy" });
  await call(SUP, "verify_closure", { referral_id: referral, decision: "close", note: "Receipt confirmed" });
  assert.equal((await get()).status, "closed");
  assert.equal((await call<any[]>(WORKER, "list_requests"))[0].status, "closed");
  await call(SUP, "reopen_referral", { referral_id: referral, note: "Amount short" });
  assert.deepEqual([(await get()).status, (await get()).overdue], ["submitted", false]);
});

test("activity is the caller's own; the administrator sees all", async () => {
  const mine = await call<any[]>(DEPT, "list_activity");
  assert.ok(mine.length > 0 && mine.every((a) => a.by === "Dept"));
  assert.ok((await call<any[]>(ADMIN, "list_activity")).some((a) => a.by === "Fac"));
  assert.equal((await call<any[]>(ADMIN, "list_accounts")).length, 9);
  assert.equal((await call<any[]>(DEPT, "list_accounts")).length, 1);
  assert.equal((await call<any[]>(FAC, "list_persons")).length, 1);
});

test("a department officer with no department sees every referral, and the system issues the acknowledgement number", async () => {
  await t.db.exec(`update profiles set department = null where id = '${OTHERDEPT}'`);
  await call(FAC, "create_referral", { person_id: person, department: "education", scheme: "School fee support", need: "Fee support for a child", consent: "true" });
  const seen = await call<any[]>(OTHERDEPT, "list_referrals");
  const education = seen.find((r) => r.department === "education");
  assert.ok(education && seen.some((r) => r.department === "labour"));
  await call(OTHERDEPT, "department_action", { referral_id: education.id, action_taken: "acknowledge" });
  assert.match((await call<any>(OTHERDEPT, "get_referral", { id: education.id })).ack_reference, /^ACK\/EDU\/\d{4}\/\d{6}$/);
  await no(call(OTHERDEPT, "department_action", { referral_id: education.id, action_taken: "acknowledge", ack_reference: "x" }), /wrong_stage/);
  await t.db.exec(`update profiles set department = 'education' where id = '${OTHERDEPT}'`);
});
