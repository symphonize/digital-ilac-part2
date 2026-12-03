// The Assistant Labour Officer's other services: edits, Aadhaar seeding, jurisdiction and grievances.
import assert from "node:assert/strict";
import { before, test } from "node:test";
import { database } from "./db.js";

let t: Awaited<ReturnType<typeof database>>;
const id = (n: number) => `00000000-0000-0000-0000-0000000000${String(n).padStart(2, "0")}`;
const [REG, ALO] = [1, 2].map(id);
const PERSON = id(50);
const call = async <T = any>(who: string | null, fn: string, args: object = {}) =>
  (await t.as<{ r: T }>(who, `select public.${fn}($1::jsonb) as r`, [JSON.stringify(args)]))[0].r;
const no = (p: Promise<unknown>, what: RegExp) => assert.rejects(p, what);

before(async () => {
  t = await database();
  await t.db.exec(`
    insert into centres values ('S12', 'ILAC Mangalagiri', 'A', 'Guntur');
    insert into auth.users select ('00000000-0000-0000-0000-0000000000' || lpad(n::text, 2, '0'))::uuid from generate_series(1, 2) n;
    insert into profiles (id, role, name_en, name_te, centre_code) values ('${REG}', 'registration', 'Reg', 'R', 'S12'), ('${ALO}', 'alo', 'Officer', 'O', 'S12');
    insert into persons (id, centre_code, name_en, mobile, address, occupation, status, bocw_status, bocw_number, bocw_valid_until)
      values ('${PERSON}', 'S12', 'Kolli Ramesh', '9701234503', 'Mangalagiri', 'Carpenter', 'verified', 'registered', 'ALOMGL1/GTR/2022/0411', current_date + 100);
  `);
});

test("editing a worker keeps what changed; Aadhaar is seeded once and then searchable", async () => {
  const edit = { person_id: PERSON, mobile: "9701234599", address: "Tadepalli", occupation: "Carpenter", remarks: "Number changed" };
  await no(call(REG, "edit_bocw_worker", edit), /not_permitted/);
  await no(call(ALO, "edit_bocw_worker", { ...edit, remarks: "" }), /reason_required/);
  await call(ALO, "edit_bocw_worker", edit);
  await no(call(ALO, "edit_bocw_worker", edit), /nothing_changed/);
  const [log] = await call<any[]>(ALO, "list_bocw_edits");
  assert.deepEqual(Object.keys(log.changes).sort(), ["address", "mobile"]);
  assert.equal((await call<any[]>(ALO, "find_bocw_workers", { list: "unseeded" })).length, 1);
  await call(ALO, "seed_aadhaar", { person_id: PERSON, aadhaar: "100100100999" });
  assert.equal((await call<any[]>(ALO, "find_bocw_workers", { list: "unseeded" })).length, 0);
  assert.equal((await call(null, "check_bocw_status", { by: "aadhaar", value: "100100100999" })).aadhaar, "XXXXXXXX0999");
  assert.equal((await call(ALO, "bocw_report")).trades[0].total, 1);
  assert.equal((await call(ALO, "chowk_report")).workers, 1);
});

test("a mandal is mapped to one office once", async () => {
  await call(ALO, "add_jurisdiction", { district: "Guntur", mandal: "Mangalagiri" });
  await no(call(ALO, "add_jurisdiction", { district: "guntur", mandal: "mangalagiri" }), /already_mapped/);
  const [row] = await call<any[]>(ALO, "list_jurisdiction");
  await call(ALO, "remove_jurisdiction", { id: row.id });
  assert.equal((await call<any[]>(ALO, "list_jurisdiction")).length, 0);
});

test("a grievance goes from receipt to acceptance, conciliation within 45 days, and closure", async () => {
  const g = { worker_name: "Kolli Ramesh", mobile: "9701234503", district: "Guntur", mandal: "Mangalagiri", village: "Mandadam", establishment: "Amaravati Infra Works", estab_mandal: "Tadepalli", category: "WM", sub_category: "MW", amount: "12000", description: "Wages for two months are not paid." };
  await no(call(REG, "file_grievance", g), /not_permitted/);
  const made = await call(ALO, "file_grievance", g);
  assert.match(made.ref, /^GTR-WM-MW-\d+-\d{2}-\d{2}$/);
  await no(call(ALO, "act_grievance", { id: made.id, action: "close", note: "Too early" }), /wrong_stage/);
  await no(call(ALO, "act_grievance", { id: made.id, action: "reject" }), /reason_required/);
  await call(ALO, "act_grievance", { id: made.id, action: "accept" });
  await call(ALO, "act_grievance", { id: made.id, action: "meeting", on_date: "2026-12-10", note: "Both parties attended" });
  await no(call(ALO, "act_grievance", { id: made.id, action: "admit", on_date: "2026-12-15" }), /missing_fields:venue/);
  await call(ALO, "act_grievance", { id: made.id, action: "admit", on_date: "2026-12-15", venue: "ALO office" });
  const got = await call(ALO, "get_grievance", { id: made.id });
  assert.equal(got.status, "admitted");
  assert.equal(Math.round((Date.parse(got.due_on) - Date.parse(got.created_at.slice(0, 10))) / 86_400_000), 45);
  await call(ALO, "act_grievance", { id: made.id, action: "close", note: "Wages paid in full" });
  assert.deepEqual((await call(ALO, "get_grievance", { id: made.id })).events.map((e: any) => e.action), ["received", "accept", "meeting", "admit", "close"]);
});
