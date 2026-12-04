import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { before, test } from "node:test";
import { database } from "./db.ts";

const REG = "00000000-0000-0000-0000-000000000001", SUP = "00000000-0000-0000-0000-000000000002", COUNSEL = "00000000-0000-0000-0000-000000000003", FAR = "00000000-0000-0000-0000-000000000004",
  FARSUP = "00000000-0000-0000-0000-000000000005", EMP = "00000000-0000-0000-0000-000000000006", BOSS = "00000000-0000-0000-0000-000000000007", TRAIN = "00000000-0000-0000-0000-000000000008";
let t: Awaited<ReturnType<typeof database>>;
const call = async <T = any>(who: string, fn: string, p: object = {}) => ((await t.as(who, `select public.${fn}($1::jsonb) as r`, [JSON.stringify(p)])) as { r: T }[])[0].r;
const day = (n: number) => new Date(Date.now() + n * 86400000).toISOString().slice(0, 10);

before(async () => {
  t = await database();
  await t.db.exec(`
    insert into centres values ('S12', 'ILAC Mangalagiri', 'M', 'Guntur'), ('S09', 'ILAC Vijayawada', 'V', 'NTR');
    insert into auth.users select ('00000000-0000-0000-0000-0000000000' || lpad(n::text, 2, '0'))::uuid from generate_series(1, 8) n;
    insert into profiles (id, role, name_en, name_te, centre_code, district) values
      ('${REG}', 'registration', 'Reg', 'R', 'S12', 'Guntur'), ('${SUP}', 'supervisor', 'Sup', 'S', 'S12', 'Guntur'),
      ('${COUNSEL}', 'counsellor', 'Sowjanya', 'S', 'S12', 'Guntur'), ('${FAR}', 'registration', 'Far', 'F', 'S09', 'NTR'), ('${FARSUP}', 'supervisor', 'FarSup', 'F', 'S09', 'NTR'),
      ('${EMP}', 'employment', 'Emp', 'E', 'S12', 'Guntur'), ('${BOSS}', 'employer', 'Boss', 'B', 'S12', 'Guntur'), ('${TRAIN}', 'training', 'Tr', 'T', 'S12', 'Guntur');
    insert into employers (centre_code, user_id, name, contact, industry, verified) values ('S12', '${BOSS}', 'Sri Constructions', 'Office', 'Construction', true);
    insert into worksites (centre_code, name, employer, address) values ('S12', 'Block C', 'Sri Constructions', 'Mandadam');
  `);
});

const picture = "data:image/png;base64,iVBORw0KGgo=";
const form = (n: number, extra: object = {}) => ({
  id: randomUUID(), type: "outreach", captured_at: new Date().toISOString(), cash_receipt: `CR-${n}`, years: "1", declaration_accepted: "true",
  aadhaar: "555500001111", name: "Gorle Appa Rao", father_name: "Gorle Subbaiah", gender: "male", dob: "1985-03-04", phone: "9000044401", religion: "Hindu", caste: "BC-B", sub_caste: "Other", marital_status: "married",
  ifsc: "SBIN0001184", account: "32104623873", account_again: "32104623873", account_name: "Gorle Appa Rao", state: "Andhra Pradesh", district: "Guntur", mandal: "Mangalagiri",
  village: "Nidamarru", pincode: "522503", trade: "Mason", training: "no", work_pincode: "522503", present_same: "yes", gramg_worker: "no", union_member: "no",
  family: JSON.stringify([{ name: "Gorle Sita", relation: "daughter", dob: "2012-05-05", aadhaar: "123412341234", nominee: "yes", share: "100" }]),
  file_photo: picture, file_signature: picture, file_declaration: picture, ...extra,
});

test("a form filled offline arrives with its documents and cash receipt and waits for the supervisor", async () => {
  await assert.rejects(call(REG, "submit_outreach", form(0, { cash_receipt: "" })), /cash_receipt/);
  const sent = form(1);
  const first = await call(REG, "submit_outreach", sent);
  assert.equal(first.status, "recorded");
  assert.equal((await call(REG, "submit_outreach", sent)).repeat, true);
  const app = await call(SUP, "get_bocw", { id: first.application_id });
  assert.deepEqual([app.status, app.files.length, app.payments[0].mode], ["pending", 3, "cash"]);
  assert.doesNotMatch(JSON.stringify(app), /555500001111|32104623873|CR-1"/);
  assert.equal((await call(SUP, "outreach_receipt", { application_id: first.application_id })).receipt, "CR-1");
  await assert.rejects(call(REG, "submit_outreach", form(1, { aadhaar: "555500009999", phone: "9000044466" })), /receipt_used/);

  const again = await call(REG, "submit_outreach", form(2, { name: "G. Apparao", phone: "9000044499", dob: "1986-01-01" }));
  assert.equal(again.status, "conflict");
  assert.equal((await call(REG, "open_duplicates")).count, 1);
  const held = (await call<any[]>(SUP, "list_duplicates")).find((c) => c.new.id === again.person_id);
  assert.ok(held.reasons.includes("aadhaar"));
  await assert.rejects(call(SUP, "decide_bocw", { application_id: again.application_id, decision: "approved", remarks: "Fine" }), /duplicate_open/);
  await call(REG, "note_duplicate", { case_id: held.id, reason: "Brother using the same card" });
  assert.equal((await call(SUP, "list_duplicate_notes")).reasons[String(held.id)], "Brother using the same card");

  const far = await call(FAR, "submit_outreach", form(3, { phone: "9000044477" }));
  assert.equal(far.status, "conflict");
  assert.equal((await call(FAR, "list_duplicate_notes")).elsewhere[0].centre, "ILAC Mangalagiri");
  await assert.rejects(call(FARSUP, "decide_bocw", { application_id: far.application_id, decision: "approved", remarks: "Fine" }), /aadhaar_registered/);
});

test("family study details and documents belong to the officer; the counsellor only reads", async () => {
  const worker = (await call<any[]>(REG, "list_persons")).find((x) => x.name_en === "Gorle Appa Rao");
  const added = await call(REG, "add_member", { person_id: worker.id, name: "Gorle Ravi", relation: "son", dob: "2008-02-02", education: "Intermediate first year", study_status: "studying", study_institution: "Government Junior College" });
  assert.ok(added.id);
  await call(REG, "update_member", { member_id: added.id, education: "Intermediate second year", study_status: "studying", study_institution: "Government Junior College", study_year: "2026-27" });
  const pdf = { member_id: added.id, kind: "aadhaar", evidence_file: "data:application/pdf;base64,JVBERi0=", evidence_name: "a.pdf" };
  await assert.rejects(call(COUNSEL, "add_counselling_file", pdf), /not_permitted/);
  await call(REG, "add_counselling_file", pdf);
  assert.equal((await call<any[]>(COUNSEL, "list_member_files", { member_id: added.id }))[0].kind, "aadhaar");
  const history = await call(COUNSEL, "dependent_history", { member_id: added.id });
  assert.deepEqual([history.education, history.study.study_year], ["Intermediate second year", "2026-27"]);
});

test("the checklist is recorded at the site and verified by the training officer", async () => {
  const site = (await t.db.query<{ id: string }>("select id from worksites where name = 'Block C'")).rows[0].id;
  const item = { status: "met", observation: "Seen", action: "", person: "" };
  await call(REG, "add_readiness_check", { id: randomUUID(), worksite_id: site, permission_ref: "PRM-9", visit_date: day(0), site_host: "Suresh", trainer: "Uma", host_confirmed: "true", trainer_confirmed: "true", trip_ref: "trip-0001", participant_category: "Workers", decision: "ready", items: JSON.stringify([1, 2, 3, 4, 5, 6].map(() => item)), evidence: picture });
  const row = (await call(TRAIN, "list_readiness")).rows[0];
  assert.deepEqual([row.status, row.trip_ref, row.officer, row.has_evidence, "evidence" in row], ["submitted", "TRIP-0001", null, true, false]);
  await assert.rejects(call(REG, "verify_readiness", { readiness_id: row.id, action: "verified", note: "Checked" }), /not_permitted/);
  await call(TRAIN, "verify_readiness", { readiness_id: row.id, action: "verified", note: "Checked with host" });
  assert.deepEqual([(await call(SUP, "list_readiness")).rows[0].officer, (await call(EMP, "list_readiness")).rows.length], ["Tr", 0]);
});

test("a labour requisition is raised by the employer, verified, reviewed and then opens vacancies", async () => {
  const ask = { representative: "K. Rao", contact: "9000012345", worksite_name: "Block C", location: "Mandadam", site_officer: "M. Das", starts_on: day(5), ends_on: day(60), valid_until: day(30), working_hours: "9 to 5", duration: "55 days", reporting_place: "Site gate", wage_rate: "750", wage_basis: "day", pay_frequency: "Weekly", pay_method: "Bank transfer", trade_1: "Mason", workers_1: "4", trade_2: "Painter", workers_2: "2" };
  await assert.rejects(call(BOSS, "save_requisition", { ...ask, trade_1: "", trade_2: "" }), /trade/);
  const made = await call(BOSS, "save_requisition", ask);
  await assert.rejects(call(SUP, "review_requisition", { requisition_id: made.id, action: "approved", note: "Looks right" }), /wrong_stage/);
  await assert.rejects(call(EMP, "verify_requisition", { requisition_id: made.id, action: "verified", record: "Visited the site" }), /briefing/);
  await call(EMP, "verify_requisition", { requisition_id: made.id, action: "returned", record: "Add transport details" });
  await call(BOSS, "save_requisition", { ...ask, requisition_id: made.id, transport: "Bus from the centre" });
  await call(EMP, "verify_requisition", { requisition_id: made.id, action: "verified", record: "Visited the site", briefing: "Terms explained to workers" });
  await call(SUP, "review_requisition", { requisition_id: made.id, action: "approved", note: "Facilitation recorded" });
  const vacancies = await call<any[]>(EMP, "list_vacancies");
  assert.deepEqual(vacancies.map((v) => [v.job_role, v.positions]).sort(), [["Mason", 4], ["Painter", 2]]);
  assert.equal((await call<any[]>(BOSS, "list_requisitions"))[0].status, "approved");
});
