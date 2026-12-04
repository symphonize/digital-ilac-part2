// DEM-05 and the review changes (BOCW, household baseline, worksite link), run against the real migrations.
import assert from "node:assert/strict";
import { before, test } from "node:test";
import { database } from "./db.js";

let t: Awaited<ReturnType<typeof database>>;
const id = (n: number) => `00000000-0000-0000-0000-0000000000${String(n).padStart(2, "0")}`;
const [COUNSEL, SUP, DISTRICT, ADMIN, WORKER, REG, OTHER, FAC, EMPLOYER] = [1, 2, 3, 4, 5, 6, 7, 8, 9].map(id);
const call = async <T = any>(who: string | null, fn: string, args: object = {}) =>
  (await t.as<{ r: T }>(who, `select public.${fn}($1::jsonb) as r`, [JSON.stringify(args)]))[0].r;
const no = (p: Promise<unknown>, what: RegExp) => assert.rejects(p, what);
const day = (n: number) => new Date(Date.now() + n * 86_400_000).toISOString().slice(0, 10);
let person: string, child: string, caseId: string;
const own = async () => (await call<any[]>(COUNSEL, "list_cases")).find((c) => c.id === caseId);

before(async () => {
  t = await database();
  await t.db.exec(`
    insert into centres values ('S12', 'A', 'A', 'Guntur'), ('S09', 'B', 'B', 'NTR');
    insert into auth.users select ('00000000-0000-0000-0000-0000000000' || lpad(n::text, 2, '0'))::uuid from generate_series(1, 9) n;
    insert into profiles (id, role, name_en, name_te, centre_code, district) values
      ('${COUNSEL}', 'counsellor', 'Counsel', 'C', 'S12', 'Guntur'), ('${SUP}', 'supervisor', 'Sup', 'S', 'S12', 'Guntur'), ('${DISTRICT}', 'district', 'Dist', 'D', 'S12', 'Guntur'),
      ('${ADMIN}', 'admin', 'Adm', 'A', 'S12', 'Guntur'), ('${WORKER}', 'worker', 'W', 'W', 'S12', 'Guntur'), ('${REG}', 'registration', 'Reg', 'R', 'S12', 'Guntur'),
      ('${OTHER}', 'counsellor', 'Far', 'F', 'S09', 'NTR'), ('${FAC}', 'facilitation', 'Fac', 'F', 'S12', 'Guntur'), ('${EMPLOYER}', 'employer', 'Boss', 'B', 'S12', 'Guntur');
  `);
  person = (await t.db.query<{ id: string }>(`insert into persons (centre_code, user_id, name_en) values ('S12', '${WORKER}', 'Nalla Siva Kumar') returning id`)).rows[0].id;
  child = (await t.db.query<{ id: string }>(`insert into household_members (person_id, name, relation, dob) values ('${person}', 'Nalla Charan', 'son', '2012-08-21') returning id`)).rows[0].id;
});

test("a case needs the family's agreement, one at a time, with the milestone template in force", async () => {
  const found = await call<any[]>(COUNSEL, "list_dependents", { q: "charan" });
  assert.equal(found[0].worker_name, "Nalla Siva Kumar");
  await no(call(SUP, "list_dependents"), /not_permitted/);
  await no(call(COUNSEL, "open_case", { member_id: child, concern: "Needs guidance" }), /counselling_consent/);
  caseId = (await call(COUNSEL, "open_case", { member_id: child, concern: "Needs guidance after Class 10", consent: "true" })).id;
  await no(call(COUNSEL, "open_case", { member_id: child, concern: "Second case", consent: "true" }), /case_open/);
  assert.equal((await own()).milestones.length, 3);
});

test("counselling records and restricted notes are closed to everyone but the centre's counsellor", async () => {
  await call(COUNSEL, "add_case_note", { case_id: caseId, note: "Family finances are strained" });
  assert.equal((await own()).notes.length, 1);
  for (const who of [SUP, DISTRICT, ADMIN, WORKER, REG, OTHER, FAC]) {
    assert.deepEqual(await call(who, "list_cases"), []);
    assert.equal((await t.as(who, "select * from counselling_notes")).length, 0);
  }
  await no(call(OTHER, "add_case_note", { case_id: caseId, note: "Reading this" }), /not_found/);
  // The worker's own history does not carry counselling entries.
  assert.doesNotMatch(JSON.stringify(await call(WORKER, "get_person")), /counselling/);
  await no(t.as(COUNSEL, "update counselling_cases set status = 'closed'"), /permission denied/);
});

test("plan, referral, milestones, appointment and outcome", async () => {
  await no(call(COUNSEL, "close_case", { case_id: caseId, outcome: "goal_achieved", note: "Done well" }), /plan_needed/);
  await no(call(COUNSEL, "save_case_plan", { case_id: caseId, assessment: "Good at maths" }), /missing_fields/);
  await call(COUNSEL, "save_case_plan", { case_id: caseId, assessment: "Good at maths", career_plan: "Polytechnic diploma", education_goal: "Diploma" });
  await call(COUNSEL, "add_case_referral", { case_id: caseId, kind: "vocational", institution: "Government Polytechnic", programme: "Civil diploma", reason: "Matches interest" });
  const referral = (await own()).referrals[0].id;
  await no(call(COUNSEL, "update_case_referral", { referral_id: referral, status: "admitted", evidence: "Slip" }), /wrong_stage/);
  await call(COUNSEL, "update_case_referral", { referral_id: referral, status: "applied" });
  await no(call(COUNSEL, "update_case_referral", { referral_id: referral, status: "admitted" }), /missing_fields/);
  await call(COUNSEL, "update_case_referral", { referral_id: referral, status: "admitted", evidence: "Admission 4411" });
  const [first, second] = (await own()).milestones;
  await call(COUNSEL, "record_milestone", { milestone_id: first.id, status: "achieved", achieved_on: day(0), note: "Assessment done" });
  await no(call(COUNSEL, "record_milestone", { milestone_id: second.id, status: "missed", note: "Family away" }), /missing_fields/);
  await call(COUNSEL, "record_milestone", { milestone_id: second.id, status: "missed", note: "Family away", follow_up: day(7) });
  await no(call(COUNSEL, "add_appointment", { case_id: caseId, starts_at: "2020-01-01T10:00", venue: "ILAC centre" }), /date_past/);
  await call(COUNSEL, "add_appointment", { case_id: caseId, starts_at: `${day(2)}T10:00`, venue: "ILAC centre" });
  const mine = await call<any[]>(WORKER, "my_appointments");
  assert.deepEqual(Object.keys(mine[0]).sort(), ["id", "kind", "starts_at", "status", "venue"]);
  await no(call(COUNSEL, "my_appointments"), /not_permitted/);
});

test("the report counts the records, stays in scope and hides restricted details", async () => {
  const board = await call(DISTRICT, "mis_report");
  assert.deepEqual(board.centres, ["S12"]);
  const figures = Object.fromEntries(board.figures.map((f: any) => [f.metric, [f.numerator, f.denominator]]));
  assert.deepEqual(figures, { dependents_counselled: [0, 1], appointments_completed: [0, 1], interest_assessed: [0, 1], iecp_prepared: [1, 1], iecp_active: [1, 1], plans_completed: [0, 1], followups_pending: [1, 2], continuation_verified: [0, 0], admissions_verified: [0, 0], vocational_verified: [0, 1], scholarships_received: [0, 0], milestones_achieved: [1, 3], welfare_closed: [0, 0] });
  assert.doesNotMatch(JSON.stringify(board), /Charan|finances|Polytechnic diploma/);
  assert.equal((await call(SUP, "mis_report", { centre: "S12" })).figures.length, 13);
  await no(call(DISTRICT, "mis_report", { centre: "S09" }), /not_permitted/);
  await no(call(COUNSEL, "mis_report"), /not_permitted/);
  const past = await call(DISTRICT, "mis_report", { from: "2020-01-01", to: "2020-12-31" });
  assert.equal(past.figures[0].denominator, 0);
});

test("the query is limited to permitted measures and reconciles with the dashboard", async () => {
  const q = await call(DISTRICT, "governed_query", { metric: "milestones_achieved" });
  assert.deepEqual([q.numerator, q.denominator, q.rows.length, q.reconciled], [1, 3, 3, true]);
  await no(call(DISTRICT, "governed_query", { metric: "salaries" }), /metric_not_permitted/);
  await no(call(SUP, "governed_query", { metric: "milestones_achieved" }), /not_permitted/);
});

test("rule changes alter the permitted filters, measures and milestones", async () => {
  await call(ADMIN, "propose_report_config", { metrics: ["cases_with_plan"], filters: ["period"] });
  assert.equal((await call(DISTRICT, "mis_report")).figures.length, 1);
  await no(call(DISTRICT, "mis_report", { centre: "S12" }), /filter_not_permitted/);
  await no(call(DISTRICT, "governed_query", { metric: "milestones_achieved" }), /metric_not_permitted/);
  await no(call(ADMIN, "propose_report_config", { metrics: ["names"], filters: [] }), /invalid_value/);
  await call(ADMIN, "propose_milestone_config", { steps: "Home visit\nSchool visit", every_days: "14" });
  await assert.rejects(call(COUNSEL, "close_case", { case_id: caseId, outcome: "continuing_education", note: "Admitted to diploma" }), /mandatory_open/);
  await call(COUNSEL, "close_case", { case_id: caseId, outcome: "discontinued", note: "Family moved away" });
  await no(call(COUNSEL, "add_case_note", { case_id: caseId, note: "Late note here" }), /case_closed/);
  const second = (await call(COUNSEL, "open_case", { member_id: child, concern: "Follow-up support", consent: "true" })).id;
  const cases = await call<any[]>(COUNSEL, "list_cases");
  assert.deepEqual(cases.find((c) => c.id === second).milestones.map((m: any) => m.title), ["Home visit", "School visit"]);
  assert.equal(cases.find((c) => c.id === caseId).milestones.length, 3);
});

test("BOCW status, validity and renewal", async () => {
  await no(call(REG, "set_bocw", { person_id: person, bocw_status: "registered", bocw_number: "AP/1" }), /missing_fields/);
  await call(REG, "set_bocw", { person_id: person, bocw_status: "registered", bocw_number: "AP/GNT/1001", bocw_valid_until: day(30) });
  await no(call(REG, "renew_bocw", { person_id: person, reference: "RCT-1", valid_until: day(10) }), /renewal_date/);
  await call(REG, "renew_bocw", { person_id: person, reference: "RCT-1", valid_until: day(400) });
  const extra = await call(WORKER, "get_household");
  assert.equal(extra.renewals[0].reference, "RCT-1");
  await no(call(WORKER, "renew_bocw", { person_id: person, reference: "RCT-2", valid_until: day(800) }), /not_permitted/);
  const base = { request_id: "11111111-1111-1111-1111-111111111111", name_en: "Pothula Lakshmi", gender: "female", consent_registration: "true", bocw_status: "registered", bocw_number: "AP/GNT/1002", bocw_valid_until: day(100) };
  await no(call(REG, "register_person", base), /missing_fields.*bocw_card/);
  const made = await call(REG, "register_person", { ...base, file_bocw_card: "data:image/svg+xml;base64,PHN2Zy8+", name_bocw_card: "card.svg", source_bocw_card: "scan" });
  assert.equal((await call(REG, "get_person", { id: made.id })).person.bocw_status, "registered");
});

test("household baseline is saved once per worker and kept to those who may read the worker", async () => {
  const base = { person_id: person, housing: "rented", ration_card: "rice_card", income_band: "10000_20000", native_district: "Guntur", earning_members: "2", school_age_children: "1", bank_account: "true" };
  await no(call(COUNSEL, "save_baseline", base), /not_permitted/);
  await call(REG, "save_baseline", base);
  await call(REG, "save_baseline", { ...base, housing: "own" });
  assert.equal((await call(WORKER, "get_household")).baseline.housing, "own");
  assert.equal((await t.as(OTHER, "select * from household_baselines")).length, 0);
});

test("an employer sees only worksites tied to their demand and cannot link another's", async () => {
  await t.db.exec(`insert into employers (centre_code, user_id, name, contact, industry) values ('S12', '${EMPLOYER}', 'Sri Constructions', 'Suresh', 'Construction')`);
  const sites = (await t.db.query<{ id: string; name: string }>(`insert into worksites (centre_code, name, employer, address) values ('S12', 'Block C', 'Sri Constructions', 'Road'), ('S12', 'School', 'Other Works', 'Lane') returning id, name`)).rows;
  assert.deepEqual((await call<any[]>(EMPLOYER, "list_worksites")).map((s) => s.name), ["Block C"]);
  const demand = { job_role: "Mason", wage: "700", location: "Road", positions: "1" };
  await no(call(EMPLOYER, "add_vacancy", { ...demand, worksite_id: sites[1].id }), /not_found/);
  await call(EMPLOYER, "add_vacancy", { ...demand, worksite_id: sites[0].id });
  assert.equal((await call<any[]>(EMPLOYER, "list_vacancies"))[0].worksite, "Block C");
});

test("the worker list shows the Board registration status and can be searched by its number", async () => {
  const list = await call<any[]>(REG, "list_persons", { q: "AP/GNT/1002" });
  assert.deepEqual(list.map((x) => [x.bocw_number, x.bocw_status]), [["AP/GNT/1002", "registered"]]);
  assert.ok((await call<any[]>(REG, "list_persons")).every((x) => "bocw_status" in x && "bocw_valid_until" in x));
});
