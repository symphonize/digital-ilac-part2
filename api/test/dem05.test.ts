// DEM-05 in the order it is shown: dependent counselling (13.1 to 13.6), referral, milestones, outcome, report and query.
import assert from "node:assert/strict";
import { before, test } from "node:test";
import { database } from "./db.js";

let t: Awaited<ReturnType<typeof database>>;
const id = (n: number) => `00000000-0000-0000-0000-0000000000${String(n).padStart(2, "0")}`;
const [COUNSEL, SUP, DISTRICT, ALO] = [1, 2, 3, 4].map(id);
const call = async <T = any>(who: string | null, fn: string, args: object = {}) =>
  (await t.as<{ r: T }>(who, `select public.${fn}($1::jsonb) as r`, [JSON.stringify(args)]))[0].r;
const day = (n: number) => new Date(Date.now() + n * 86_400_000).toISOString().slice(0, 10);

before(async () => {
  t = await database();
  await t.db.exec(`
    insert into centres values ('S12', 'ILAC Mangalagiri', 'M', 'Guntur');
    insert into auth.users select ('00000000-0000-0000-0000-0000000000' || lpad(n::text, 2, '0'))::uuid from generate_series(1, 4) n;
    insert into profiles (id, role, name_en, name_te, centre_code, district) values
      ('${COUNSEL}', 'counsellor', 'Counsel', 'C', 'S12', 'Guntur'), ('${SUP}', 'supervisor', 'Sup', 'S', 'S12', 'Guntur'),
      ('${DISTRICT}', 'district', 'Dist', 'D', 'S12', 'Guntur'), ('${ALO}', 'alo', 'Alo', 'A', 'S12', 'Guntur');
  `);
  const person = (await t.db.query<{ id: string }>("insert into persons (centre_code, name_en, mobile) values ('S12', 'Nalla Siva Kumar', '9848012345') returning id")).rows[0].id;
  await t.db.query("insert into household_members (person_id, name, relation, dob) values ($1, 'Nalla Charan', 'son', '2012-08-21')", [person]);
});

test("a dependent's case runs from intake to outcome, and the report reconciles with the query", async () => {
  const child = (await call<any[]>(COUNSEL, "list_dependents"))[0];
  const caseId = (await call(COUNSEL, "open_case", { member_id: child.id, concern: "Guidance on courses after Class 10", consent: "true" })).id;
  const own = async () => (await call<any[]>(COUNSEL, "list_cases")).find((c) => c.id === caseId);
  await assert.rejects(call(COUNSEL, "save_case_intake", { case_id: caseId, education_stage: "Class 9" }), /missing_fields/);
  await call(COUNSEL, "save_case_intake", { case_id: caseId, education_stage: "Class 9", aspirations: "Wants to study civil engineering", challenges: "Distance to college", risk: "irregular", age_verified: "true" });
  await call(COUNSEL, "add_appointment", { case_id: caseId, starts_at: `${day(1)}T10:00`, venue: "ILAC centre", mode: "individual" });
  const slot = (await own()).appointments[0];
  assert.deepEqual([slot.mode, slot.mentor], ["individual", "Counsel"]);
  await assert.rejects(call(COUNSEL, "record_session", { appointment_id: slot.id, discussed: "Courses" }), /missing_fields/);
  await call(COUNSEL, "record_session", { appointment_id: slot.id, discussed: "Courses after Class 10", advice: "Visit the polytechnic", follow_up_on: day(14) });
  await assert.rejects(call(COUNSEL, "review_case_plan", { case_id: caseId, review_note: "Reviewed with family", review_due: day(30) }), /plan_needed/);
  await call(COUNSEL, "save_case_plan", { case_id: caseId, assessment: "Strong in mathematics", interests: "Drawing", pathway_options: "Polytechnic; ITI", career_plan: "Civil diploma", learner_choice: "Polytechnic diploma", review_due: day(30) });
  await call(COUNSEL, "review_case_plan", { case_id: caseId, review_note: "Reviewed with family", review_due: day(60) });
  for (const kind of ["education", "scholarship"]) await call(COUNSEL, "add_case_referral", { case_id: caseId, kind, institution: "Government Polytechnic", programme: `${kind} support`, reason: "Matches the plan" });
  const first = (await own()).referrals[0].id;
  await call(COUNSEL, "update_case_referral", { referral_id: first, status: "applied" });
  await call(COUNSEL, "update_case_referral", { referral_id: first, status: "admitted", evidence: "Admission 4411" });
  const [one, two] = (await own()).milestones;
  await call(COUNSEL, "record_milestone", { milestone_id: one.id, status: "achieved", achieved_on: day(0), note: "Assessment done" });
  await call(COUNSEL, "record_milestone", { milestone_id: two.id, status: "missed", note: "Family away", follow_up: day(7) });

  const actions = await call<any[]>(SUP, "case_actions");
  assert.deepEqual([actions[0].overdue, actions[0].due], [true, day(7)]);
  assert.doesNotMatch(JSON.stringify(actions), /Charan|mathematics|polytechnic/i);
  await assert.rejects(call(ALO, "case_actions"), /not_permitted/);

  const board = await call(DISTRICT, "mis_report");
  const figures = Object.fromEntries(board.figures.map((f: any) => [f.metric, [f.numerator, f.denominator]]));
  assert.deepEqual(figures, { dependents_counselled: [1, 1], appointments_completed: [1, 1], interest_assessed: [1, 1], iecp_prepared: [1, 1], iecp_active: [1, 1], plans_completed: [0, 1], followups_pending: [1, 2], continuation_verified: [0, 0], admissions_verified: [0, 1], vocational_verified: [0, 0], scholarships_received: [0, 1], milestones_achieved: [1, 3], welfare_closed: [0, 0] });
  assert.ok(board.as_of);
  for (const metric of board.metrics) assert.equal((await call(DISTRICT, "governed_query", { metric, from: day(-30), to: day(200), centre: "S12" })).reconciled, true, metric);
  await call(COUNSEL, "close_case", { case_id: caseId, outcome: "discontinued", note: "Family moved away" });
});

test("the public status check answers for a waiting application as well as a registration", async () => {
  const sent = await call(ALO, "submit_bocw", {
    kind: "new", name: "Pilli Lakshmi Devi", father_name: "Pilli Rao", gender: "female", dob: "1992-04-10", phone: "9000011103",
    religion: "hindu", caste: "bc", sub_caste: "x", marital_status: "married", aadhaar: "123412341234", ifsc: "SBIN0001234", account: "1234567890", account_again: "1234567890",
    account_name: "Pilli Lakshmi Devi", state: "Andhra Pradesh", district: "Guntur", mandal: "Mangalagiri", village: "Nidamarru", pincode: "522503",
    trade: "mason", training: "no", work_pincode: "522503", years: "1", payment_mode: "upi", declaration_accepted: "true",
    family: JSON.stringify([{ name: "Pilli Anil", relation: "son", dob: "2012-01-01", nominee: "yes", share: "100" }]),
    file_photo: "data:image/png;base64,iVBORw0KGgo=", file_signature: "data:image/png;base64,iVBORw0KGgo=", file_declaration: "data:application/pdf;base64,JVBERi0=",
  });
  for (const [by, value] of [["mobile", "9000011103"], ["aadhaar", "123412341234"], ["registration", sent.worker_no.toLowerCase()]]) {
    const found = await call(null, "check_bocw_status", { by, value });
    assert.deepEqual([found.status, found.name, found.application_no], ["pending", "Pilli Lakshmi Devi", sent.worker_no], by);
  }
  await call(SUP, "decide_bocw", { application_id: sent.id, decision: "approved" });
  const done = await call(null, "check_bocw_status", { by: "mobile", value: "9000011103" });
  assert.equal(done.status, "registered");
  assert.ok(done.reg_no);
  assert.equal(await call(null, "check_bocw_status", { by: "mobile", value: "9848012345" }), null);
});
