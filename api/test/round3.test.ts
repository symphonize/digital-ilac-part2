// Third review round: extra registration fields, follow-up completion, search by occupation, trip return check, readiness checklist.
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { before, test } from "node:test";
import { database } from "./db.js";

let t: Awaited<ReturnType<typeof database>>;
const id = (n: number) => `00000000-0000-0000-0000-0000000000${String(n).padStart(2, "0")}`;
const [REG, ADMIN, TRAIN, SUP, FAC, EMPO] = [1, 2, 3, 4, 5, 6].map(id);
const call = async <T = any>(who: string | null, fn: string, args: object = {}) =>
  (await t.as<{ r: T }>(who, `select public.${fn}($1::jsonb) as r`, [JSON.stringify(args)]))[0].r;
const no = (p: Promise<unknown>, what: RegExp) => assert.rejects(p, what);
const day = (n: number) => new Date(Date.now() + n * 86_400_000).toISOString().slice(0, 10);
let site: string, a: string, b: string;

before(async () => {
  t = await database();
  await t.db.exec(`
    insert into centres values ('S12', 'A', 'A', 'Guntur');
    insert into auth.users select ('00000000-0000-0000-0000-0000000000' || lpad(n::text, 2, '0'))::uuid from generate_series(1, 6) n;
    insert into profiles (id, role, name_en, name_te, centre_code) values
      ('${REG}', 'registration', 'Reg', 'R', 'S12'), ('${ADMIN}', 'admin', 'Adm', 'A', 'S12'), ('${TRAIN}', 'training', 'Trn', 'T', 'S12'),
      ('${SUP}', 'supervisor', 'Sup', 'S', 'S12'), ('${FAC}', 'facilitation', 'Fac', 'F', 'S12'), ('${EMPO}', 'employment', 'Emp', 'E', 'S12');
  `);
});

test("an extra registration field set by the Administrator is asked for and kept", async () => {
  await call(ADMIN, "propose_intake_config", { duplicate_threshold: "70", required: ["gender"], extra: "Blood group | రక్త వర్గం*\nUnion name" });
  const rule = (await call<any[]>(ADMIN, "list_config")).find((c) => c.key === "intake" && c.status === "active");
  assert.deepEqual(rule.value.extra.map((e: any) => [e.key, e.required]), [["x_blood_group", true], ["x_union_name", false]]);
  const base = { request_id: randomUUID(), name_en: "Kota Ramu", gender: "male", consent_registration: "true", occupation: "Mason" };
  await no(call(REG, "register_person", base), /missing_fields:Blood group/);
  const made = await call(REG, "register_person", { ...base, extra_x_blood_group: "O+" });
  a = made.id;
  assert.deepEqual((await call(REG, "get_person", { id: a })).person.extra, { x_blood_group: "O+" });
  await no(call(ADMIN, "propose_intake_config", { duplicate_threshold: "70", extra: "Bad, label" }), /invalid_value/);
});

test("search finds a worker by occupation", async () => {
  assert.equal((await call<any[]>(REG, "list_persons", { q: "mason" })).length, 1);
  assert.equal((await call<any[]>(REG, "list_persons", { q: "welder" })).length, 0);
});

test("the person named as responsible completes a follow-up; others cannot", async () => {
  await call(REG, "add_plan_item", { person_id: a, goal: "Skilled work", action: "Join a mela", owner: "Fac", follow_up: day(7) });
  const item = (await call(REG, "get_person", { id: a })).plan[0].id;
  await t.db.exec(`update plan_items set owner = 'Sup' where id = '${item}'`);
  await no(call(FAC, "complete_plan_item", { item_id: item, outcome: "Joined the mela", evidence: "Token 4", completed_on: day(0) }), /not_permitted/);
  await t.db.exec(`update plan_items set owner = 'Fac' where id = '${item}'`);
  await call(FAC, "complete_plan_item", { item_id: item, outcome: "Joined the mela", evidence: "Token 4", completed_on: day(0) });
  assert.equal((await call<any[]>(FAC, "list_follow_ups")).length, 0);
});

test("field capture takes a location image and no worker; the same day and activity is held", async () => {
  await call(REG, "add_worksite", { name: "Block C", employer: "Sri Constructions", address: "Mangalagiri" });
  site = (await call<any[]>(REG, "list_worksites"))[0].id;
  const png = "data:image/png;base64,iVBORw0KGgo=";
  const rec = (over: object = {}) => ({ id: randomUUID(), worksite_id: site, kind: "visit", entry_mode: "device", activity: "Concrete work", workers_present: "12", captured_at: new Date().toISOString(), lat: "16.4307", lng: "80.5656", geo_image: png, ...over });
  const first = await call(REG, "submit_field_record", rec());
  assert.equal(first.status, "recorded");
  const again = await call(REG, "submit_field_record", rec());
  assert.equal(again.status, "conflict");
  await no(call(REG, "submit_field_record", rec({ activity: "Other", geo_image: "data:text/html;base64,AA==" })), /invalid_value/);
  const list = await call<any[]>(REG, "list_field_records");
  assert.deepEqual([list[0].employer, list[0].has_image, Number(list[0].lat)], ["Sri Constructions", true, 16.4307]);
  assert.match((await call(REG, "get_field_record", { id: list[1].id })).geo_image, /^data:image\/png/);
});

test("a trip takes any worker; the return check is one answer or names who did not return", async () => {
  const p = await t.db.query<{ id: string }>(`insert into persons (centre_code, name_en) values ('S12', 'Worker A'), ('S12', 'Worker B') returning id`);
  [a, b] = p.rows.map((r) => r.id);
  await call(TRAIN, "add_batch", { title: "Safety", provider: "NAC", starts_on: day(1), capacity: "10" });
  const batch = (await call<any[]>(TRAIN, "list_batches"))[0].id;
  const trip = { batch_id: batch, purpose: "Visit to the worksite", trip_date: day(0), vehicle_number: "AP07 TX 1234", seats: "5", driver_name: "Ramu", licence_until: day(200), fitness_until: day(200), passengers: [a, b] };
  await call(TRAIN, "create_trip", trip); // not enrolled in the batch, still allowed
  const made = (await call<any[]>(TRAIN, "list_trips"))[0];
  await call(SUP, "decide_trip", { trip_id: made.id, decision: "authorised", reason: "Documents checked" });
  await call(TRAIN, "record_departure", { trip_id: made.id, boarded: [a, b], odometer_out: "100" });
  await no(call(TRAIN, "complete_trip", { trip_id: made.id, odometer_in: "150", all_returned: "false", not_returned: [] }), /missing_fields:not_returned/);
  await call(TRAIN, "complete_trip", { trip_id: made.id, odometer_in: "150", all_returned: "false", not_returned: [b] });
  const open = (await call<any[]>(TRAIN, "list_trips"))[0];
  assert.deepEqual([open.status, ...open.passengers.map((x: any) => x.back).sort()], ["departed", "not_returned", "returned"]);
  await no(call(TRAIN, "complete_trip", { trip_id: made.id, odometer_in: "150" }), /unaccounted/);
  await no(call(TRAIN, "record_return", { trip_id: made.id, person_id: b, back: "transferred", note: "Went home with family" }), /ack_ref/);
  await call(TRAIN, "record_return", { trip_id: made.id, person_id: b, back: "transferred", note: "Went home with family", ack_ref: "ACK-7" });
  await call(TRAIN, "complete_trip", { trip_id: made.id, odometer_in: "150" });
  const done = (await call<any[]>(TRAIN, "list_trips"))[0];
  assert.deepEqual([done.status, done.verified_by !== null], ["completed", true]);
});

test("the readiness checklist can be switched off by the Administrator and checks its entries", async () => {
  const item = (over: object = {}) => ({ status: "met", observation: "Seen", action: "", person: "", ...over });
  const check = (over: object = {}) => ({ id: randomUUID(), worksite_id: site, permission_ref: "PRM-1", visit_date: day(0), site_host: "Suresh", trainer: "Uma", host_confirmed: "true", trainer_confirmed: "true", decision: "ready", items: [1, 2, 3, 4, 5, 6].map(() => item()), ...over });
  await no(call(EMPO, "add_readiness_check", check()), /not_permitted/);
  await no(call(REG, "add_readiness_check", check({ trainer_confirmed: "" })), /missing_fields/);
  await call(REG, "add_readiness_check", check());
  const listed = await call(REG, "list_readiness");
  assert.equal(listed.rows[0].status, "submitted");
  assert.deepEqual([listed.enabled, listed.rows.length, listed.rows[0].worksite], [true, 1, "Block C"]);
  await no(call(REG, "add_readiness_check", check({ items: [item({ status: "not_applicable", observation: "" }), ...[2, 3, 4, 5, 6].map(() => item())] })), /reason_required/);
  await no(call(REG, "add_readiness_check", check({ items: [item({ status: "not_met" }), ...[2, 3, 4, 5, 6].map(() => item())] })), /missing_fields:action/);
  await no(call(REG, "add_readiness_check", check({ items: [item({ status: "not_met", action: "Fix", person: "Host" }), ...[2, 3, 4, 5, 6].map(() => item())] })), /wrong_stage/);
  await no(call(FAC, "add_readiness_check", check()), /not_permitted/);
  await call(ADMIN, "propose_readiness_config", {});
  assert.equal((await call(REG, "list_readiness")).enabled, false);
  await no(call(REG, "add_readiness_check", check()), /feature_off/);
});
