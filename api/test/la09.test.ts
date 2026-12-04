// DEM-05 as form LA-09 sets it out: request, background, plan, referrals with proof, supervisor validation, report.
import assert from "node:assert/strict";
import { before, test } from "node:test";
import { database } from "./db.js";

let t: Awaited<ReturnType<typeof database>>;
const id = (n: number) => `00000000-0000-0000-0000-0000000000${String(n).padStart(2, "0")}`;
const [COUNSEL, SUP, DISTRICT, REG, ADMIN] = [1, 2, 3, 4, 5].map(id);
const call = async <T = any>(who: string | null, fn: string, args: object = {}) =>
  (await t.as<{ r: T }>(who, `select public.${fn}($1::jsonb) as r`, [JSON.stringify(args)]))[0].r;
const day = (n: number) => new Date(Date.now() + n * 86_400_000).toISOString().slice(0, 10);
let child: string, adult: string;

before(async () => {
  t = await database();
  await t.db.exec(`
    insert into centres values ('S12', 'ILAC Mangalagiri', 'M', 'Guntur');
    insert into auth.users select ('00000000-0000-0000-0000-0000000000' || lpad(n::text, 2, '0'))::uuid from generate_series(1, 5) n;
    insert into profiles (id, role, name_en, name_te, centre_code, district) values
      ('${COUNSEL}', 'counsellor', 'Sowjanya', 'S', 'S12', 'Guntur'), ('${SUP}', 'supervisor', 'Sup', 'S', 'S12', 'Guntur'),
      ('${DISTRICT}', 'district', 'Dist', 'D', 'S12', 'Guntur'), ('${REG}', 'registration', 'Reg', 'R', 'S12', 'Guntur'), ('${ADMIN}', 'admin', 'Adm', 'A', 'S12', 'Guntur');
  `);
  const person = (await t.db.query<{ id: string }>("insert into persons (centre_code, name_en, mobile) values ('S12', 'Nalla Siva Kumar', '9848012345') returning id")).rows[0].id;
  child = (await t.db.query<{ id: string }>("insert into household_members (person_id, name, relation, dob) values ($1, 'Nalla Charan', 'son', '2012-08-21') returning id", [person])).rows[0].id;
  adult = (await t.db.query<{ id: string }>("insert into household_members (person_id, name, relation, dob) values ($1, 'Nalla Divya', 'daughter', '2008-02-01') returning id", [person])).rows[0].id;
});

const request = (member_id: string, extra: object = {}) => ({ member_id, consent: "true", concern: "Guidance after Intermediate", counsellor: "Sowjanya", starts_at: `${day(1)}T10:00`, venue: "ILAC centre", mode: "individual", ...extra });

test("the centre officer raises the request; a child needs a guardian and is never sent to work", async () => {
  assert.deepEqual(await call(REG, "list_counsellors"), ["Sowjanya"]);
  assert.equal((await call<any[]>(REG, "list_dependents")).length, 2);
  await assert.rejects(call(REG, "request_counselling", request(child)), /guardian_name/);
  const made = await call(REG, "request_counselling", request(child, { guardian_name: "Nalla Siva Kumar", guardian_relation: "Father" }));
  const seen = await call<any[]>(REG, "list_counselling_requests");
  assert.deepEqual([seen[0].ref, seen[0].counsellor_name], [made.ref, "Sowjanya"]);
  assert.doesNotMatch(JSON.stringify(seen), /Guidance after/);
  assert.deepEqual(await call(REG, "list_cases"), []);
  await assert.rejects(call(COUNSEL, "add_case_referral", { case_id: made.id, kind: "apprenticeship", institution: "Works", programme: "Mason", reason: "Interested in work" }), /minor_placement/);
});

test("stages stay separate, need proof, count only after the supervisor validates", async () => {
  const made = await call(REG, "request_counselling", request(adult));
  const own = async () => (await call<any[]>(COUNSEL, "list_cases")).find((c) => c.id === made.id);
  await call(COUNSEL, "save_case_intake", { case_id: made.id, education_stage: "Intermediate completed", aspirations: "Wants a diploma", preferred_route: "Polytechnic", support_needs: "Hostel" });
  await call(COUNSEL, "save_case_plan", { case_id: made.id, assessment: "Strong in maths", interests: "Design", pathway_options: "Diploma", career_plan: "Civil diploma", learner_choice: "Civil diploma", review_due: day(30), follow_up_officer: "Sowjanya", guardian_ack_by: "Nalla Divya", guardian_ack_on: day(0) });
  await call(COUNSEL, "add_milestone", { case_id: made.id, title: "Scholarship Sanctioned", planned_on: day(60), institution: "Welfare Board", responsible: "Sowjanya", acknowledged_by: "Nalla Divya" });
  for (const [kind, programme] of [["education", "Civil diploma"], ["scholarship", "Education assistance"]]) await call(COUNSEL, "add_case_referral", { case_id: made.id, kind, institution: "Government Polytechnic", programme, reason: "Matches the plan", deadline: day(20), scheme: kind === "scholarship" ? "Board scholarship" : "" });
  const [edu, money] = (await own()).referrals;
  assert.equal(money.scheme, "Board scholarship");
  await call(COUNSEL, "update_case_referral", { referral_id: edu.id, status: "applied", application_ref: "APP-1" });
  await assert.rejects(call(COUNSEL, "update_case_referral", { referral_id: edu.id, status: "sanctioned", evidence: "Letter" }), /wrong_stage/);
  await call(COUNSEL, "update_case_referral", { referral_id: edu.id, status: "offered", evidence: "Allotment order" });
  await assert.rejects(call(COUNSEL, "update_case_referral", { referral_id: edu.id, status: "admitted" }), /missing_fields/);
  await call(COUNSEL, "update_case_referral", { referral_id: edu.id, status: "admitted", evidence: "Admission 4411", evidence_file: "data:application/pdf;base64,JVBERi0=", evidence_name: "admission.pdf" });
  await call(COUNSEL, "update_case_referral", { referral_id: money.id, status: "applied" });
  await call(COUNSEL, "update_case_referral", { referral_id: money.id, status: "sanctioned", evidence: "Sanction order" });
  await assert.rejects(call(COUNSEL, "update_case_referral", { referral_id: money.id, status: "received", evidence: "Credited" }), /receipt_ref/);
  assert.equal("evidence_file" in (await own()).referrals[0], false);

  const figure = async () => (await call(DISTRICT, "governed_query", { metric: "admissions_verified" }));
  assert.deepEqual([(await figure()).numerator, (await figure()).denominator], [0, 1]);
  await assert.rejects(call(SUP, "verify_outcome", { referral_id: edu.id, note: "Seen the order" }), /wrong_stage/);
  await call(COUNSEL, "submit_outcome", { referral_id: edu.id });
  await assert.rejects(call(COUNSEL, "update_case_referral", { referral_id: edu.id, status: "completed", evidence: "Done" }), /awaiting_validation/);
  await assert.rejects(call(COUNSEL, "verify_outcome", { referral_id: edu.id, note: "Seen the order" }), /not_permitted/);
  const waiting = await call<any[]>(SUP, "list_outcomes");
  assert.doesNotMatch(JSON.stringify(waiting), /Divya|Strong in/);
  assert.equal((await call(SUP, "get_outcome_file", { referral_id: edu.id })).mime, "application/pdf");
  await call(SUP, "verify_outcome", { referral_id: edu.id, note: "Admission letter checked" });
  const after = await figure();
  assert.deepEqual([after.numerator, after.denominator, after.reconciled], [1, 1, true]);
  assert.deepEqual(await call(DISTRICT, "referral_breakdown"), { total: 1, verified: 1, unverified: 0, applied: 0, proposed: 0, not_admitted: 0 });
  const record = await call(SUP, "la09_record", { id: made.id });
  assert.doesNotMatch(JSON.stringify(record), /Strong in maths|evidence_file/);
  assert.equal(record.actions.at(-1).title, "Scholarship Sanctioned");
});

test("a milestone added to the template by the Administrator is offered to new requests", async () => {
  await call(ADMIN, "propose_milestone_config", { steps: "Assessment completed\nScholarship Sanctioned", every_days: "20" });
  const config = (await call<any[]>(COUNSEL, "list_config")).find((c) => c.key === "milestone" && c.status === "active");
  assert.ok(config.value.steps.includes("Scholarship Sanctioned"));
});
