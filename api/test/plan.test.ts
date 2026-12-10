import assert from "node:assert/strict";
import { before, test } from "node:test";
import { database } from "./db.ts";

const id = (n: number) => `00000000-0000-0000-0000-0000000000${String(n).padStart(2, "0")}`;
const [REG, SUP, COUNSEL, FAC, TRAIN, EMP, WORKER, FAR, ALO] = [1, 2, 3, 4, 5, 6, 7, 8, 9].map(id);
let t: Awaited<ReturnType<typeof database>>;
const call = async <T = any>(who: string, fn: string, p: object = {}) => ((await t.as(who, `select public.${fn}($1::jsonb) as r`, [JSON.stringify(p)])) as { r: T }[])[0].r;
const day = (n: number) => new Date(Date.now() + n * 86400000).toISOString().slice(0, 10);
const pdf = "data:application/pdf;base64,JVBERi0=";
let worker: string, daughter: string, plan: any;

before(async () => {
  t = await database();
  await t.db.exec(`
    insert into centres values ('S12', 'ILAC Mangalagiri', 'M', 'Guntur'), ('S09', 'ILAC Vijayawada', 'V', 'NTR');
    insert into auth.users select ('00000000-0000-0000-0000-0000000000' || lpad(n::text, 2, '0'))::uuid from generate_series(1, 9) n;
    insert into profiles (id, role, name_en, name_te, centre_code, district) values
      ('${REG}', 'registration', 'Ravi', 'R', 'S12', 'Guntur'), ('${SUP}', 'supervisor', 'Sup', 'S', 'S12', 'Guntur'), ('${COUNSEL}', 'counsellor', 'Sowjanya', 'S', 'S12', 'Guntur'),
      ('${FAC}', 'facilitation', 'Fac', 'F', 'S12', 'Guntur'), ('${TRAIN}', 'training', 'Trainer', 'T', 'S12', 'Guntur'), ('${EMP}', 'employment', 'Empo', 'E', 'S12', 'Guntur'),
      ('${WORKER}', 'worker', 'Nalla Ramesh', 'N', 'S12', 'Guntur'), ('${FAR}', 'registration', 'Far', 'F', 'S09', 'NTR'), ('${ALO}', 'alo', 'Alo', 'A', 'S12', 'Guntur');
    insert into employers (centre_code, name, contact, industry, verified) values ('S12', 'Sri Constructions', 'Office', 'Construction', true);
  `);
  worker = (await t.db.query<{ id: string }>(`insert into persons (centre_code, user_id, name_en, mobile, dob, occupation, status) values ('S12', '${WORKER}', 'Nalla Ramesh', '9848099999', '1991-01-01', 'Helper', 'verified') returning id`)).rows[0].id;
  daughter = (await t.db.query<{ id: string }>("insert into household_members (person_id, name, relation, dob, education) values ($1, 'Nalla Sravani', 'daughter', $2, 'Class 10') returning id", [worker, day(-15 * 365)])).rows[0].id;
});

const action = (extra: object) => ({ person_id: worker, expected_outcome: "Outcome expected", milestone: "Milestone", follow_up: day(7), ...extra });

test("a family plan with actions for several services, reviewed by the worker", async () => {
  await assert.rejects(call(REG, "save_action", action({ category: "counselling", goal: "Career guidance", action: "Counsel", responsible_role: "counsellor", owner: "Sowjanya" })), /no_plan/);
  await call(REG, "save_plan", { person_id: worker, plan_type: "family", title: "Skill and family support", situation: "Construction helper", needs: ["skill", "employment", "dependent_education"], aspiration: "Certified electrician", starts_on: day(0), review_on: day(14) });
  for (const a of [
    { category: "counselling", goal: "Career guidance", action: "Conduct career counselling", responsible_role: "counsellor", owner: "Sowjanya" },
    { category: "training", goal: "Skill development", action: "Facilitate electrical training", responsible_role: "training", owner: "Trainer" },
    { category: "certification", goal: "Trade certification", action: "Follow up on assessment", responsible_role: "training", owner: "Trainer" },
    { category: "employment", goal: "Employment assistance", action: "Identify openings", responsible_role: "employment", owner: "Empo" },
    { category: "education_assistance", goal: "Educational assistance", action: "Scholarship for the daughter", responsible_role: "facilitation", owner: "Fac", beneficiary: daughter },
  ]) await call(REG, "save_action", action(a));
  await assert.rejects(call(REG, "save_action", action({ category: "other", goal: "Wrong staff", action: "Try", responsible_role: "training", owner: "Sowjanya" })), /owner/);
  await assert.rejects(call(FAR, "save_plan", { person_id: worker }), /not_found/);
  plan = await call(REG, "get_plan", { person_id: worker });
  assert.match(plan.plan.ref, /^IDP-\d{5}$/);
  assert.deepEqual([plan.plan.coordinator_name, plan.plan.status, plan.actions.length], ["Ravi", "draft", 5]);
  await assert.rejects(call(REG, "close_plan", { plan_id: plan.plan.id, summary: "Done now", worker_reviewed: "true" }), /review_needed/);
  await call(WORKER, "review_plan", { review_status: "agreed", preferences: "Weekend classes" });
  assert.equal((await call(REG, "get_plan", { person_id: worker })).plan.status, "active");
  assert.equal((await call(TRAIN, "list_follow_ups")).length, 2);
  assert.equal((await call(EMP, "list_follow_ups"))[0].plan, plan.plan.ref);
});

test("an action is done only on what its own service record shows, and closes nothing else", async () => {
  const of = (c: string) => plan.actions.find((a: any) => a.category === c).id;
  const done = (who: string, c: string, extra: object = {}) => call(who, "complete_plan_item", { item_id: of(c), outcome: "Completed as planned", evidence: "Record 77", completed_on: day(0), ...extra });
  await assert.rejects(done(COUNSEL, "counselling"), /record_not_ready/);
  const self = await call(REG, "worker_member", { person_id: worker });
  const made = await call(REG, "request_counselling", { member_id: self.id, consent: "true", concern: "Wants to become an electrician", counsellor: "Sowjanya", starts_at: `${day(2)}T11:00`, venue: "ILAC centre" });
  await call(COUNSEL, "save_assessment", { case_id: made.id, assessment: "Suited to electrical work", interests: "Wiring" });
  await done(COUNSEL, "counselling", { case_id: made.id });
  await assert.rejects(done(TRAIN, "training"), /record_not_ready/);
  await assert.rejects(done(EMP, "training"), /not_permitted/);
  const batch = (await t.db.query<{ id: string }>("insert into training_batches (centre_code, title, provider, starts_on, capacity) values ('S12', 'Electrician', 'Skill centre', current_date, 20) returning id")).rows[0].id;
  const enrolment = (await t.db.query<{ id: string }>("insert into enrolments (batch_id, centre_code, person_id, person_ref, person_name, consent_by, status) values ($1, 'S12', $2, 'WRK', 'Nalla Ramesh', 'worker', 'attended') returning id", [batch, worker])).rows[0].id;
  await assert.rejects(done(TRAIN, "training", { enrolment_id: enrolment }), /record_not_ready/);
  await t.db.query("update enrolments set status = 'completed' where id = $1", [enrolment]);
  await done(TRAIN, "training", { enrolment_id: enrolment });
  await assert.rejects(done(TRAIN, "certification"), /record_not_ready/);
  await done(TRAIN, "certification", { evidence_file: pdf });
  await assert.rejects(done(EMP, "employment"), /record_not_ready/);
  await assert.rejects(done(FAC, "education_assistance"), /record_not_ready/);
  const after = await call(REG, "get_plan", { person_id: worker });
  assert.deepEqual([after.actions.filter((a: any) => a.status === "open").length, after.plan.status], [2, "active"]);
  await assert.rejects(call(REG, "close_plan", { plan_id: plan.plan.id, summary: "Done now", worker_reviewed: "true" }), /actions_open/);

  const ref = (await t.db.query<{ id: string }>("insert into referrals (centre_code, person_id, person_ref, person_name, department, scheme, need, sla_days, due_at, status) values ('S12', $1, 'WRK', 'Nalla Ramesh', 'education', 'Scholarship for daughter', 'Class 10 fees', 15, now() - interval '1 day', 'decided') returning id", [worker])).rows[0].id;
  await assert.rejects(done(FAC, "education_assistance", { referral_id: ref }), /record_not_ready/);
  await call(FAC, "link_action", { action_id: of("education_assistance"), referral_id: ref });
  assert.equal((await call(SUP, "plan_monitor")).referrals[0].status, "decided");
  await t.db.query("update referrals set status = 'closed' where id = $1", [ref]);
  await done(FAC, "education_assistance");
});

test("the supervisor watches, escalates and changes the coordinator; the plan closes on evidence", async () => {
  const employment = plan.actions.find((a: any) => a.category === "employment").id;
  await t.db.query("update plan_items set follow_up = current_date - 2 where id = $1", [employment]);
  const watch = await call(SUP, "plan_monitor");
  assert.deepEqual([watch.total, watch.active, watch.pending, watch.overdue, watch.late.length], [1, 1, 1, 1, 1]);
  await call(SUP, "escalate_action", { action_id: employment, note: "Contact the employer this week" });
  assert.equal((await call(EMP, "list_follow_ups"))[0].escalation, "Contact the employer this week");
  const staff = (await call(SUP, "get_plan", { person_id: worker })).staff;
  const alo = staff.find((x: any) => x.role === "alo").id;
  await assert.rejects(call(REG, "reassign_coordinator", { plan_id: plan.plan.id, staff_id: alo, reason: "Staff transfer" }), /not_permitted/);
  await call(SUP, "reassign_coordinator", { plan_id: plan.plan.id, staff_id: alo, reason: "Staff transfer" });
  await call(REG, "drop_action", { action_id: employment, reason: "Worker moving; employment to be taken up later" });
  await call(ALO, "close_plan", { plan_id: plan.plan.id, summary: "Reviewed with the worker; employment left for later", worker_reviewed: "true" });
  const closed = await call(SUP, "get_plan", { person_id: worker });
  assert.deepEqual([closed.plan.status, closed.plan.coordinator_name, closed.actions.length], ["closed", "Alo", 5]);
  for (const kind of ["created", "action_assigned", "reviewed", "action_completed", "escalated", "coordinator_changed", "action_not_pursued", "closed"]) assert.ok(closed.events.some((e: any) => e.action === kind), kind);
  assert.match(closed.events.find((e: any) => e.action === "coordinator_changed").detail, /Ravi → Alo · Staff transfer/);
});

test("the worker sees their own plan; the worker's counselling stays out of the dependent figures and the family list", async () => {
  const mine = await call(WORKER, "my_plan");
  assert.deepEqual([mine.actions.length, mine.actions.find((a: any) => a.beneficiary === "Nalla Sravani")?.family], [5, false]);
  const family = (await call(REG, "get_person", { id: worker })).members;
  assert.deepEqual(family.map((m: any) => m.relation), ["daughter"]);
  const rows = await t.db.query<{ n: number }>("select count(*)::int as n from public.measure_rows('dependents_counselled', array['S12'], current_date - 30, current_date + 30) where counted");
  assert.equal(rows.rows[0].n, 0);
});
