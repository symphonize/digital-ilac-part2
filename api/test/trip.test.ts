// Trip Authorisation and Passenger Reconciliation Statement: particulars, substitution, handover and return.
import assert from "node:assert/strict";
import { before, test } from "node:test";
import { database } from "./db.js";

let t: Awaited<ReturnType<typeof database>>;
const id = (n: number) => `00000000-0000-0000-0000-0000000000${String(n).padStart(2, "0")}`;
const [TRAIN, SUP] = [1, 2].map(id);
const call = async <T = any>(who: string, fn: string, args: object = {}) =>
  (await t.as<{ r: T }>(who, `select public.${fn}($1::jsonb) as r`, [JSON.stringify(args)]))[0].r;
const day = (n: number) => new Date(Date.now() + n * 86_400_000).toISOString().slice(0, 10);
let a: string, b: string, c: string;

before(async () => {
  t = await database();
  await t.db.exec(`
    insert into centres values ('S12', 'ILAC Mangalagiri', 'M', 'Guntur');
    insert into auth.users select ('00000000-0000-0000-0000-0000000000' || lpad(n::text, 2, '0'))::uuid from generate_series(1, 2) n;
    insert into profiles (id, role, name_en, name_te, centre_code, district) values ('${TRAIN}', 'training', 'Uma', 'U', 'S12', 'Guntur'), ('${SUP}', 'supervisor', 'Sup', 'S', 'S12', 'Guntur');
  `);
  [a, b, c] = (await t.db.query<{ id: string }>("insert into persons (centre_code, name_en) values ('S12', 'Worker A'), ('S12', 'Worker B'), ('S12', 'Worker C') returning id")).rows.map((r) => r.id);
});

test("journey particulars, substitution within capacity, handover and an exception that stays open", async () => {
  await call(TRAIN, "add_batch", { title: "Safety", provider: "NAC", starts_on: day(1), capacity: "10" });
  const batch = (await call<any[]>(TRAIN, "list_batches"))[0].id;
  const trip = { batch_id: batch, purpose: "Visit to the worksite", trip_date: day(0), vehicle_number: "AP07 TX 1234", seats: "2", driver_name: "Ramu", licence_until: day(200), fitness_until: day(200), passengers: [a, b],
    destination: "Capital Works Block C", route: "Mangalagiri to Mandadam", planned_departure: `${day(0)}T09:00`, planned_return: `${day(0)}T17:00`, driver_contact: "9000012345", receiving_officer: "Suresh", briefing: "Safety rules explained", emergency_contact: "108" };
  await assert.rejects(call(TRAIN, "create_trip", { ...trip, planned_return: `${day(0)}T08:00` }), /return_before_departure/);
  await assert.rejects(call(TRAIN, "create_trip", { ...trip, driver_contact: "12" }), /invalid_mobile/);
  await call(TRAIN, "create_trip", trip);
  const made = (await call<any[]>(TRAIN, "list_trips"))[0];
  assert.deepEqual([made.destination, made.receiving_officer, made.status], ["Capital Works Block C", "Suresh", "awaiting_approval"]);
  await call(SUP, "decide_trip", { trip_id: made.id, decision: "authorised", reason: "Documents checked" });
  await assert.rejects(call(TRAIN, "substitute_passenger", { trip_id: made.id, add: c, reason: "One more to travel" }), /over_capacity/);
  await call(TRAIN, "substitute_passenger", { trip_id: made.id, remove: b, add: c, reason: "Worker B unwell" });
  assert.equal((await call<any[]>(TRAIN, "list_trips"))[0].status, "awaiting_approval");
  await call(SUP, "decide_trip", { trip_id: made.id, decision: "authorised", reason: "New list checked" });
  await call(TRAIN, "record_departure", { trip_id: made.id, boarded: [a, c], odometer_out: "100" });
  await assert.rejects(call(TRAIN, "record_arrival", { trip_id: made.id, received_by: "Suresh", handed: [a] }), /reason_required/);
  await call(TRAIN, "record_arrival", { trip_id: made.id, received_by: "Suresh", handed: [a, c] });
  const out = await call(TRAIN, "complete_trip", { trip_id: made.id, all_returned: "false", not_returned: [c] });
  assert.equal(out.open, true);
  await call(TRAIN, "record_return", { trip_id: made.id, person_id: c, back: "other_arrangement", note: "Returned with the supervisor" });
  await call(TRAIN, "complete_trip", { trip_id: made.id, odometer_in: "160" });
  const done = (await call<any[]>(TRAIN, "list_trips"))[0];
  assert.deepEqual([done.status, done.received_by, done.verified_by, done.passengers.length], ["completed", "Suresh", "Uma", 2]);
});
