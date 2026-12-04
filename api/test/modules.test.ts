// Counselling modules used on their own, joined by the same case: assessment, plan, sessions, outcomes and monitoring.
import assert from "node:assert/strict";
import { before, test } from "node:test";
import { database } from "./db.js";

let t: Awaited<ReturnType<typeof database>>;
const id = (n: number) => `00000000-0000-0000-0000-0000000000${String(n).padStart(2, "0")}`;
const [COUNSEL, SUP, DISTRICT] = [1, 2, 3].map(id);
const call = async <T = any>(who: string, fn: string, args: object = {}) =>
  (await t.as<{ r: T }>(who, `select public.${fn}($1::jsonb) as r`, [JSON.stringify(args)]))[0].r;
const day = (n: number) => new Date(Date.now() + n * 86_400_000).toISOString().slice(0, 10);
let caseId: string;

before(async () => {
  t = await database();
  await t.db.exec(`
    insert into centres values ('S12', 'ILAC Mangalagiri', 'M', 'Guntur');
    insert into auth.users select ('00000000-0000-0000-0000-0000000000' || lpad(n::text, 2, '0'))::uuid from generate_series(1, 3) n;
    insert into profiles (id, role, name_en, name_te, centre_code, district) values
      ('${COUNSEL}', 'counsellor', 'Sowjanya', 'S', 'S12', 'Guntur'), ('${SUP}', 'supervisor', 'Sup', 'S', 'S12', 'Guntur'), ('${DISTRICT}', 'district', 'Dist', 'D', 'S12', 'Guntur');
  `);
  const person = (await t.db.query<{ id: string }>("insert into persons (centre_code, name_en) values ('S12', 'Nagarjuna') returning id")).rows[0].id;
  const member = (await t.db.query<{ id: string }>("insert into household_members (person_id, name, relation, dob) values ($1, 'akhil', 'son', '2007-06-10') returning id", [person])).rows[0].id;
  caseId = (await call(COUNSEL, "request_counselling", { member_id: member, consent: "true", concern: "Course after Intermediate", counsellor: "Sowjanya", starts_at: `${day(1)}T10:00`, venue: "ILAC centre" })).id;
});

const own = async () => (await call<any[]>(COUNSEL, "list_cases")).find((c) => c.id === caseId);

test("plan, assessment and sessions are independent and can be corrected", async () => {
  await call(COUNSEL, "save_education_plan", { case_id: caseId, career_plan: "Degree in computing", learner_choice: "B.Sc. degree", review_due: day(30) });
  await call(COUNSEL, "save_assessment", { case_id: caseId, assessment: "Good at logic", interests: "Computers" });
  const slot = (await own()).appointments[0];
  await call(COUNSEL, "reschedule_appointment", { appointment_id: slot.id, starts_at: `${day(2)}T11:00`, venue: "Room 2" });
  await call(COUNSEL, "record_session", { appointment_id: slot.id, discussed: "Courses open now", advice: "Apply for degree", follow_up_on: day(10) });
  await call(COUNSEL, "record_session", { appointment_id: slot.id, discussed: "Courses and fees", advice: "Apply for degree", follow_up_on: day(10) });
  const c = await own();
  assert.deepEqual([c.appointments[0].venue, c.appointments[0].discussed], ["Room 2", "Courses and fees"]);
});

test("an outcome is returned, corrected, validated; a rejected one never counts", async () => {
  for (const [kind, programme] of [["education", "B.Sc. Computing"], ["scholarship", "Fee support"], ["vocational", "Short course"]]) {
    await call(COUNSEL, "add_case_referral", { case_id: caseId, kind, institution: "Government College", programme, reason: "Matches the plan", deadline: day(5) });
  }
  const [edu, money, short] = (await own()).referrals;
  for (const r of [edu, money, short]) await call(COUNSEL, "update_case_referral", { referral_id: r.id, status: "applied" });
  await call(COUNSEL, "update_case_referral", { referral_id: edu.id, status: "admitted", evidence: "Slip 1" });
  await call(COUNSEL, "update_case_referral", { referral_id: short.id, status: "admitted", evidence: "Slip 2" });
  await call(COUNSEL, "update_case_referral", { referral_id: money.id, status: "sanctioned", evidence: "Order 9" });
  assert.equal((await call<any[]>(SUP, "list_outcomes")).length, 0, "nothing reaches the supervisor until submitted");
  for (const r of [edu, short]) await call(COUNSEL, "submit_outcome", { referral_id: r.id });
  await call(SUP, "verify_outcome", { referral_id: edu.id, decision: "returned", note: "Slip is not readable" });
  await call(COUNSEL, "submit_outcome", { referral_id: edu.id, evidence: "Clear slip 1" });
  await call(SUP, "verify_outcome", { referral_id: edu.id, decision: "validated", note: "Slip checked" });
  await call(SUP, "verify_outcome", { referral_id: short.id, decision: "rejected", note: "No such course" });
  const count = async (metric: string) => { const r = await call(DISTRICT, "governed_query", { metric }); return [r.numerator, r.denominator, r.reconciled]; };
  assert.deepEqual(await count("admissions_verified"), [1, 1, true]);
  assert.deepEqual(await count("vocational_verified"), [0, 1, true]);
  assert.deepEqual(await count("interest_assessed"), [1, 1, true]);
  assert.deepEqual(await call(DISTRICT, "scholarship_breakdown"), { referred: 1, applied: 1, sanctioned: 1, received: 0, validated: 0 });
});

test("timeline and monitoring read the same records without confidential content", async () => {
  await call(COUNSEL, "add_case_note", { case_id: caseId, note: "Private family matter" });
  const one = (await own()).milestones[0];
  await call(COUNSEL, "record_milestone", { milestone_id: one.id, status: "missed", note: "Not attended", follow_up: day(3) });
  const line = await call(SUP, "service_timeline", { case_id: caseId });
  assert.ok(line.items.length > 8);
  assert.doesNotMatch(JSON.stringify(line), /Private family|Courses and fees|Good at logic/);
  const watch = await call(DISTRICT, "counselling_monitor");
  assert.deepEqual([watch.overdue.length, watch.unresolved.length, watch.closures.length], [1, 2, 0]);
  assert.equal(watch.cases[0].member_name, null);
});
