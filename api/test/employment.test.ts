// DEM-04 rules, run against the real migrations.
import assert from "node:assert/strict";
import { before, test } from "node:test";
import { database } from "./db.js";

let t: Awaited<ReturnType<typeof database>>;
const id = (n: number) => `00000000-0000-0000-0000-0000000000${String(n).padStart(2, "0")}`;
const [EMPO, EMPLOYER, TRAIN, SUP, WORKER, ADMIN, DISTRICT, OTHER, OTHEREMP] = [1, 2, 3, 4, 5, 6, 7, 8, 9].map(id);
const call = async <T = any>(who: string | null, fn: string, args: object = {}) =>
  (await t.as<{ r: T }>(who, `select public.${fn}($1::jsonb) as r`, [JSON.stringify(args)]))[0].r;
const no = (p: Promise<unknown>, what: RegExp) => assert.rejects(p, what);
const day = (n: number) => new Date(Date.now() + n * 86_400_000).toISOString().slice(0, 10);
let a: string, b: string, vacancy: string, event: string, batch: string;

before(async () => {
  t = await database();
  await t.db.exec(`
    insert into centres values ('S12', 'A', 'A', 'Guntur'), ('S09', 'B', 'B', 'NTR');
    insert into auth.users select ('00000000-0000-0000-0000-0000000000' || lpad(n::text, 2, '0'))::uuid from generate_series(1, 9) n;
    insert into profiles (id, role, name_en, name_te, centre_code) values
      ('${EMPO}', 'employment', 'Emp', 'E', 'S12'), ('${EMPLOYER}', 'employer', 'Boss', 'B', 'S12'), ('${TRAIN}', 'training', 'Trn', 'T', 'S12'),
      ('${SUP}', 'supervisor', 'Sup', 'S', 'S12'), ('${WORKER}', 'worker', 'W', 'W', 'S12'), ('${ADMIN}', 'admin', 'Adm', 'A', 'S12'),
      ('${DISTRICT}', 'district', 'D', 'D', 'S12'), ('${OTHER}', 'restricted', 'O', 'O', 'S09'), ('${OTHEREMP}', 'employer', 'Else', 'E', 'S12');
    insert into employers (centre_code, user_id, name, contact, industry) values ('S12', '${EMPLOYER}', 'Sri Constructions', 'Suresh', 'Construction'), ('S12', '${OTHEREMP}', 'Other Builders', 'Ravi', 'Construction');
  `);
  const p = await t.db.query<{ id: string }>(`insert into persons (centre_code, user_id, name_en, mobile) values ('S12', '${WORKER}', 'Nalla Siva Kumar', '9848012345'), ('S12', null, 'Pothula Lakshmi', null) returning id`);
  [a, b] = p.rows.map((r) => r.id);
});

test("an employer adds demand for their own organisation only", async () => {
  await call(EMPLOYER, "add_vacancy", { job_role: "Mason", wage: "700 per day", location: "Mangalagiri", positions: "1" });
  const own = await call<any[]>(EMPLOYER, "list_vacancies");
  assert.equal(own[0].employer, "Sri Constructions");
  vacancy = own[0].id;
  assert.deepEqual(await call(OTHEREMP, "list_vacancies"), []);
  assert.equal((await call<any[]>(EMPO, "list_vacancies")).length, 1);
  await no(call(OTHEREMP, "set_vacancy", { vacancy_id: vacancy, status: "closed" }), /not_found/);
  await call(EMPLOYER, "set_vacancy", { vacancy_id: vacancy, status: "closed" });
  await no(call(EMPO, "record_offer", { vacancy_id: vacancy, person_id: a, status: "offered", consent: "true" }), /vacancy_closed/);
  await call(EMPO, "set_vacancy", { vacancy_id: vacancy, status: "open" });
  await no(call(TRAIN, "add_vacancy", { job_role: "Helper", wage: "500", location: "Here", positions: "2" }), /not_permitted/);
});

test("a wage is an amount and a period, shown with the rupee sign", async () => {
  await call(EMPLOYER, "add_vacancy", { job_role: "Painter", wage_amount: "4500", wage_period: "week", location: "Tenali", positions: "2" });
  const row = (await call<any[]>(EMPLOYER, "list_vacancies")).find((x) => x.job_role === "Painter");
  assert.deepEqual([row.wage, row.wage_amount, row.wage_period], ["₹4500 per week", 4500, "week"]);
  await no(call(EMPLOYER, "add_vacancy", { job_role: "Painter", wage_amount: "0", wage_period: "day", location: "Tenali", positions: "2" }), /invalid_value/);
  await no(call(EMPLOYER, "add_vacancy", { job_role: "Painter", wage_amount: "500", wage_period: "year", location: "Tenali", positions: "2" }), /invalid_value/);
});

test("officers choose workers without seeing contact details; others see no candidates", async () => {
  const list = await call<any[]>(EMPO, "list_candidates");
  assert.equal(list.length, 2);
  assert.equal("mobile" in list[0], false);
  assert.deepEqual(await call(EMPO, "list_persons"), []);
  await no(call(EMPLOYER, "list_candidates"), /not_permitted/);
});

test("job mela: capacity, one token each, spot offer needs registration and consent", async () => {
  await no(call(EMPO, "add_event", { name: "Old mela", held_on: day(-1), venue: "Town hall", capacity: "5" }), /date_past/);
  await call(EMPO, "add_event", { name: "Mangalagiri Job Mela", held_on: day(0), venue: "Town hall", capacity: "1" });
  event = (await call<any[]>(EMPO, "list_events"))[0].id;
  await no(call(EMPO, "record_offer", { vacancy_id: vacancy, person_id: a, event_id: event, status: "offered", consent: "true" }), /not_registered/);
  await call(EMPO, "register_for_event", { event_id: event, person_id: a });
  await no(call(EMPO, "register_for_event", { event_id: event, person_id: a }), /already_registered/);
  await no(call(EMPO, "register_for_event", { event_id: event, person_id: b }), /event_full/);
  await no(call(EMPO, "record_offer", { vacancy_id: vacancy, person_id: a, event_id: event, status: "offered" }), /share_consent/);
  await call(EMPO, "record_offer", { vacancy_id: vacancy, person_id: a, event_id: event, status: "offered", consent: "true" });
});

test("offer, acceptance and joining are separate, and joining needs evidence", async () => {
  const offer = (await call<any[]>(WORKER, "list_offers"))[0];
  await no(call(EMPLOYER, "offer_step", { offer_id: offer.id, step: "joined", joined_on: day(0), evidence: "Muster" }), /wrong_stage/);
  await no(call(EMPO, "respond_offer", { offer_id: offer.id, answer: "accepted" }), /not_permitted/);
  await call(WORKER, "respond_offer", { offer_id: offer.id, answer: "accepted" });
  let funnel = (await call<any[]>(EMPO, "list_events"))[0];
  assert.deepEqual([funnel.registrations.length, funnel.offers, funnel.accepted, funnel.joined], [1, 1, 1, 0]);
  await no(call(OTHEREMP, "offer_step", { offer_id: offer.id, step: "joined", joined_on: day(0), evidence: "Muster" }), /not_found/);
  await no(call(EMPLOYER, "offer_step", { offer_id: offer.id, step: "joined", joined_on: day(0) }), /missing_fields/);
  assert.ok((await call<any[]>(WORKER, "list_offers"))[0].accepted_at, "the acceptance time is kept");
  // A joining date ahead of today keeps the offer accepted until the day comes.
  await call(EMPLOYER, "offer_step", { offer_id: offer.id, step: "joined", joined_on: day(10), evidence: "Reporting letter 7" });
  let kept = (await call<any[]>(WORKER, "list_offers"))[0];
  assert.deepEqual([kept.status, kept.joined_on], ["accepted", day(10)]);
  // The worker is told at each step, and can mark the notices read.
  const kinds = (await call<any[]>(WORKER, "list_notifications")).map((n) => n.kind);
  assert.deepEqual(kinds.slice(0, 3), ["joining_date", "offer_made", "mela_registered"]);
  assert.equal((await call<any[]>(WORKER, "list_notifications")).filter((n) => n.unread).length, 3);
  await no(call(EMPLOYER, "list_notifications"), /not_permitted/);
  await call(WORKER, "read_notifications");
  assert.equal((await call<any[]>(WORKER, "list_notifications")).filter((n) => n.unread).length, 0);
  assert.equal((await call<any[]>(EMPO, "list_events"))[0].joined, 0);
  await call(EMPLOYER, "offer_step", { offer_id: offer.id, step: "joined", joined_on: day(0), evidence: "Muster roll 12" });
  funnel = (await call<any[]>(EMPO, "list_events"))[0];
  assert.equal(funnel.joined, 1);
  await call(EMPO, "record_offer", { vacancy_id: vacancy, person_id: b, status: "offered", consent: "true" });
  assert.equal((await call<any[]>(EMPLOYER, "list_offers")).length, 2);
});

test("training is voluntary; completion follows attendance", async () => {
  await call(TRAIN, "add_batch", { title: "Site safety", provider: "NAC", starts_on: day(1), capacity: "10", vacancy_id: vacancy });
  batch = (await call<any[]>(TRAIN, "list_batches"))[0].id;
  await no(call(TRAIN, "enrol", { batch_id: batch, person_id: b }), /training_consent/);
  await call(TRAIN, "enrol", { batch_id: batch, person_id: b, consent: "true" });
  await call(WORKER, "enrol", { batch_id: batch, consent: "true", person_id: b });
  const rows = (await call<any[]>(TRAIN, "list_batches"))[0].enrolments;
  assert.deepEqual(rows.map((r: any) => r.consent_by).sort(), ["recorded_at_desk", "worker"]);
  assert.equal((await call<any[]>(WORKER, "list_batches"))[0].enrolments.length, 1);
  const own = rows.find((r: any) => r.person_id === a).id;
  await no(call(TRAIN, "set_attendance", { enrolment_id: own, status: "completed" }), /wrong_stage/);
  await no(call(WORKER, "set_attendance", { enrolment_id: own, status: "attended" }), /not_permitted/);
});

const trip = (over: object = {}) => ({ batch_id: batch, purpose: "Visit to the worksite", trip_date: day(0), vehicle_number: "AP07 TX 1234", seats: "2", driver_name: "Ramu", licence_until: day(200), fitness_until: day(200), passengers: [a, b], ...over });

test("a trip is refused for too few seats, expired documents or people not enrolled", async () => {
  await no(call(TRAIN, "create_trip", trip({ seats: "1" })), /over_capacity/);
  await no(call(TRAIN, "create_trip", trip({ licence_until: day(-1) })), /licence_expired/);
  await no(call(TRAIN, "create_trip", trip({ fitness_until: day(-1) })), /fitness_expired/);
  await no(call(TRAIN, "create_trip", trip({ passengers: [] })), /no_passengers/);
  await no(call(TRAIN, "create_trip", trip({ passengers: ["00000000-0000-0000-0000-0000000000ff"] })), /not_enrolled/);
});

test("departure needs approval; completion needs every boarded passenger accounted for", async () => {
  await call(TRAIN, "create_trip", trip());
  const made = (await call<any[]>(TRAIN, "list_trips"))[0];
  assert.equal(made.status, "awaiting_approval");
  await no(call(TRAIN, "record_departure", { trip_id: made.id, boarded: [a, b], odometer_out: "1000" }), /not_authorised/);
  await no(call(TRAIN, "decide_trip", { trip_id: made.id, decision: "authorised", reason: "Checked" }), /not_permitted/);
  await call(SUP, "decide_trip", { trip_id: made.id, decision: "authorised", reason: "Documents checked" });
  await no(call(TRAIN, "record_departure", { trip_id: made.id, boarded: [a, b] }), /missing_fields/);
  await call(TRAIN, "record_departure", { trip_id: made.id, boarded: [a, b], odometer_out: "12500" });
  await no(call(TRAIN, "complete_trip", { trip_id: made.id }), /unaccounted/);
  await call(TRAIN, "record_return", { trip_id: made.id, person_id: a, back: "returned" });
  await no(call(TRAIN, "record_return", { trip_id: made.id, person_id: b, back: "other_arrangement" }), /reason_required/);
  await no(call(TRAIN, "complete_trip", { trip_id: made.id }), /unaccounted/);
  await call(TRAIN, "record_return", { trip_id: made.id, person_id: b, back: "other_arrangement", note: "Collected by family" });
  await no(call(TRAIN, "complete_trip", { trip_id: made.id }), /missing_fields/);
  await no(call(TRAIN, "complete_trip", { trip_id: made.id, odometer_in: "12400" }), /reading_lower/);
  await call(TRAIN, "complete_trip", { trip_id: made.id, odometer_in: "12562" });
  const done = (await call<any[]>(SUP, "list_trips"))[0];
  assert.deepEqual([done.status, done.odometer_out, done.odometer_in], ["completed", 12500, 12562]);
  // Travel did not create attendance.
  assert.ok((await call<any[]>(TRAIN, "list_batches"))[0].enrolments.every((e: any) => e.status === "enrolled"));
  assert.equal((await call<any[]>(WORKER, "list_trips"))[0].passengers.length, 1);
});

test("the trip rule changes the workflow", async () => {
  await call(ADMIN, "propose_trip_config", { escort_required: "true" });
  await no(call(TRAIN, "create_trip", trip()), /missing_fields:escort_name/);
  await call(TRAIN, "create_trip", trip({ escort_name: "Padma" }));
  assert.equal((await call<any[]>(TRAIN, "list_trips"))[0].status, "authorised");
});

test("another centre and anonymous callers get nothing", async () => {
  for (const fn of ["list_employers", "list_vacancies", "list_events", "list_offers", "list_batches", "list_trips"]) assert.deepEqual(await call(OTHER, fn), []);
  await no(call(null, "list_vacancies"), /permission denied/);
  await no(t.as(EMPO, "update offers set status = 'joined'"), /permission denied/);
});
