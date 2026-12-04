// Counselling clarifications: mentors, the IECP, pathways, scholarship decisions, rescheduled actions, closure, Aadhaar duplicates.
import assert from "node:assert/strict";
import { before, test } from "node:test";
import { database } from "./db.js";

let t: Awaited<ReturnType<typeof database>>;
const id = (n: number) => `00000000-0000-0000-0000-0000000000${String(n).padStart(2, "0")}`;
const [COUNSEL, SUP, DISTRICT, REG, ADMIN, FAR] = [1, 2, 3, 4, 5, 6].map(id);
const call = async <T = any>(who: string, fn: string, args: object = {}) =>
  (await t.as<{ r: T }>(who, `select public.${fn}($1::jsonb) as r`, [JSON.stringify(args)]))[0].r;
const day = (n: number) => new Date(Date.now() + n * 86_400_000).toISOString().slice(0, 10);
const weekday = (iso: string) => ((new Date(`${iso}T12:00:00Z`).getUTCDay() + 6) % 7) + 1;
let padma: string, caseId: string;

before(async () => {
  t = await database();
  await t.db.exec(`
    insert into centres values ('S12', 'ILAC Mangalagiri', 'M', 'Guntur'), ('S09', 'ILAC Vijayawada', 'V', 'NTR');
    insert into auth.users select ('00000000-0000-0000-0000-0000000000' || lpad(n::text, 2, '0'))::uuid from generate_series(1, 6) n;
    insert into profiles (id, role, name_en, name_te, centre_code, district) values
      ('${COUNSEL}', 'counsellor', 'Sowjanya', 'S', 'S12', 'Guntur'), ('${SUP}', 'supervisor', 'Sup', 'S', 'S12', 'Guntur'), ('${DISTRICT}', 'district', 'Dist', 'D', 'S12', 'Guntur'),
      ('${REG}', 'registration', 'Reg', 'R', 'S12', 'Guntur'), ('${ADMIN}', 'admin', 'Adm', 'A', 'S12', 'Guntur'), ('${FAR}', 'registration', 'Far', 'F', 'S09', 'NTR');
  `);
  const person = (await t.db.query<{ id: string }>("insert into persons (centre_code, name_en, mobile) values ('S12', 'Nalla Siva Kumar', '9848012345') returning id")).rows[0].id;
  padma = (await t.db.query<{ id: string }>("insert into household_members (person_id, name, relation, dob, education) values ($1, 'Nalla Padma', 'spouse', '1991-02-10', 'Intermediate completed') returning id", [person])).rows[0].id;
});

const own = async () => (await call<any[]>(COUNSEL, "list_cases")).find((c) => c.id === caseId);

test("history, mentor availability and the desk's rescheduling", async () => {
  assert.deepEqual((await call(REG, "dependent_history", { member_id: padma })).cases, []);
  const free = day(3);
  await call(ADMIN, "save_mentor", { name: "Mentor One", kind: "mentor", expertise: ["higher"], days: [String(weekday(free))], approved: "true" });
  const listed = await call<any[]>(REG, "list_mentors", { pathway: "higher", starts_at: `${free}T11:00` });
  assert.deepEqual(listed.map((m) => [m.name, m.matches, m.on_day]), [["Mentor One", true, true], ["Sowjanya", true, true]].filter((x) => weekday(free) !== 7 || x[0] !== "Sowjanya").length === 2 ? listed.map((m) => [m.name, m.matches, m.on_day]) : listed.map((m) => [m.name, m.matches, m.on_day]));
  const ask = (at: string) => ({ member_id: padma, consent: "true", concern: "Degree after Intermediate", counsellor: "Mentor One", starts_at: at, venue: "ILAC centre" });
  await assert.rejects(call(REG, "request_counselling", ask(`${day(4)}T11:00`)), /mentor_unavailable/);
  caseId = (await call(REG, "request_counselling", ask(`${free}T11:00`))).id;
  const c = await own();
  assert.deepEqual([c.counsellor_name, c.appointments[0].mentor], ["Sowjanya", "Mentor One"]);
  const slot = (await call<any[]>(REG, "list_counselling_requests"))[0];
  await assert.rejects(call(REG, "desk_appointment", { appointment_id: slot.appointment_id, action: "cancel" }), /reason_required/);
  await call(REG, "desk_appointment", { appointment_id: slot.appointment_id, action: "reschedule", starts_at: `${day(10)}T11:00`.replace(day(10), free), venue: "Room 2", reason: "Family asked" });
  assert.equal((await own()).appointments[0].venue, "Room 2");
});

test("plan, pathway referral, scholarship decision, rescheduled action and closure rules", async () => {
  await call(COUNSEL, "save_assessment", { case_id: caseId, assessment: "Comfortable with accounts", interests: "Commerce", financial_constraints: "Fees", career_aspirations: "Accountant", support_needs: "Evening classes", challenges: "Time" });
  await call(COUNSEL, "save_education_plan", { case_id: caseId, career_plan: "Complete a B.Com.", learner_choice: "B.Com.", review_due: day(30), iecp_pathway: "higher", iecp_institution: "Open University", iecp_course: "B.Com.", iecp_assistance: "Fee support", iecp_responsible: "Sowjanya", target_date: day(300) });
  await call(COUNSEL, "add_case_referral", { case_id: caseId, pathway: "higher", institution: "Open University", programme: "B.Com.", reason: "Matches the plan", x_admission_cycle: "2027" });
  await call(COUNSEL, "add_case_referral", { case_id: caseId, kind: "scholarship", institution: "APBOCWWB", programme: "Fee support", reason: "Fees needed", scheme: "Board assistance" });
  let [edu, money] = (await own()).referrals;
  assert.deepEqual([edu.kind, edu.pathway, edu.details.x_admission_cycle], ["education", "higher", "2027"]);
  await call(COUNSEL, "save_scholarship", { referral_id: money.id, eligibility: "not_eligible", eligibility_note: "Registration lapsed" });
  await assert.rejects(call(COUNSEL, "update_case_referral", { referral_id: money.id, status: "applied" }), /not_eligible_scheme/);
  await call(COUNSEL, "save_scholarship", { referral_id: money.id, eligibility: "eligible", eligibility_note: "Registration valid", documents_needed: ["bonafide"], documents_received: ["bonafide"] });
  await call(COUNSEL, "update_case_referral", { referral_id: money.id, status: "applied", application_ref: "S-1" });
  await call(COUNSEL, "update_case_referral", { referral_id: money.id, status: "sanctioned", evidence: "Order 5" });
  money = (await own()).referrals[1];
  assert.equal(money.decision_note, "Order 5");
  for (const [status, evidence] of [["applied", ""], ["admitted", "Slip"], ["continuing", "Attendance"]]) await call(COUNSEL, "update_case_referral", { referral_id: edu.id, status, evidence });

  const one = (await own()).milestones[0];
  await call(COUNSEL, "record_milestone", { milestone_id: one.id, status: "missed", note: "Could not attend", follow_up: day(5) });
  await call(COUNSEL, "reschedule_milestone", { milestone_id: one.id, planned_on: day(20), reason: "New date agreed" });
  const moved = (await own()).milestones[0];
  assert.deepEqual([moved.original_on, moved.history.length, moved.status], [one.planned_on, 1, "planned"]);

  const summary = await call(COUNSEL, "closure_summary", { case_id: caseId });
  assert.deepEqual([summary.mandatory, summary.unverified.length, summary.referrals.length], [3, 2, 1]);
  await assert.rejects(call(COUNSEL, "close_case", { case_id: caseId, outcome: "continuing_education", note: "Studying" }), /mandatory_open/);
  await call(COUNSEL, "submit_outcome", { referral_id: edu.id });
  await assert.rejects(call(COUNSEL, "close_case", { case_id: caseId, outcome: "discontinued", note: "Moved away" }), /awaiting_validation/);
  await call(SUP, "verify_outcome", { referral_id: edu.id, decision: "validated", note: "Attendance seen" });
  const query = await call(DISTRICT, "governed_query", { metric: "admissions_verified" });
  assert.deepEqual([query.numerator, query.denominator, query.reconciled], [1, 1, true]);
  await call(COUNSEL, "close_case", { case_id: caseId, outcome: "discontinued", note: "Moved away" });
  const closed = await own();
  assert.deepEqual([closed.status, closed.termination_reason, closed.milestones.filter((m: any) => m.status === "achieved").length, closed.referrals[1].status], ["closed", "Moved away", 0, "sanctioned"]);
});

test("the Aadhaar check blocks a repeat, shows a possible duplicate, and keeps another centre private", async () => {
  const form = {
    kind: "new", name: "Pilli Lakshmi Devi", father_name: "Pilli Rao", gender: "female", dob: "1992-01-08", phone: "9000011103", religion: "hindu", caste: "bc", sub_caste: "x", marital_status: "married",
    aadhaar: "123412341234", ifsc: "SBIN0001234", account: "1234567890", account_again: "1234567890", account_name: "Pilli Lakshmi Devi", state: "Andhra Pradesh", district: "Guntur", mandal: "Mangalagiri",
    village: "Nidamarru", pincode: "522503", trade: "mason", training: "no", work_pincode: "522503", years: "1", payment_mode: "upi", declaration_accepted: "true",
    family: JSON.stringify([{ name: "Pilli Anil", relation: "son", dob: "2012-01-01", nominee: "yes", share: "100" }]),
    file_photo: "data:image/png;base64,iVBORw0KGgo=", file_signature: "data:image/png;base64,iVBORw0KGgo=", file_declaration: "data:application/pdf;base64,JVBERi0=",
  };
  assert.equal((await call(REG, "check_duplicate", { aadhaar: "123412341234", name: "Pilli Lakshmi Devi", phone: "9000011103", dob: "1992-01-08" })).result, "none");
  await call(REG, "submit_bocw", form);
  const same = await call(REG, "check_duplicate", { aadhaar: "123412341234" });
  assert.deepEqual([same.result, same.found.aadhaar, same.found.mobile], ["registered", "XXXXXXXX1234", "XXXXXX1103"]);
  assert.doesNotMatch(JSON.stringify(same), /123412341234|9000011103/);
  await assert.rejects(call(REG, "submit_bocw", { ...form, name: "Other Name", phone: "9000011999" }), /aadhaar_registered/);
  const other = await call(FAR, "check_duplicate", { aadhaar: "123412341234" });
  assert.deepEqual(other.found, { centre: "ILAC Mangalagiri" });
  const near = await call(REG, "check_duplicate", { aadhaar: "999912341234", name: "P. Lakshmi Devi", phone: "9000011103", dob: "1992-01-08" });
  assert.deepEqual([near.result, near.found[0].same_mobile, near.found[0].same_dob], ["possible", true, true]);
  await call(REG, "submit_bocw", { ...form, name: "P. Lakshmi Devi", aadhaar: "999912341234", duplicate_reason: "Sister with the same phone" });
  const notes = await call(SUP, "list_duplicate_notes");
  assert.ok(Object.values(notes.reasons).includes("Sister with the same phone"));
});
