// Documents on file for a dependent, the masked mobile, and the record behind a report line.
import assert from "node:assert/strict";
import { before, test } from "node:test";
import { database } from "./db.js";

let t: Awaited<ReturnType<typeof database>>;
const id = (n: number) => `00000000-0000-0000-0000-0000000000${String(n).padStart(2, "0")}`;
const [COUNSEL, REG, DISTRICT, ALO] = [1, 2, 3, 4].map(id);
const call = async <T = any>(who: string, fn: string, args: object = {}) =>
  (await t.as<{ r: T }>(who, `select public.${fn}($1::jsonb) as r`, [JSON.stringify(args)]))[0].r;

before(async () => {
  t = await database();
  await t.db.exec(`
    insert into centres values ('S12', 'ILAC Mangalagiri', 'M', 'Guntur');
    insert into auth.users select ('00000000-0000-0000-0000-0000000000' || lpad(n::text, 2, '0'))::uuid from generate_series(1, 4) n;
    insert into profiles (id, role, name_en, name_te, centre_code, district) values
      ('${COUNSEL}', 'counsellor', 'Sowjanya', 'S', 'S12', 'Guntur'), ('${REG}', 'registration', 'Reg', 'R', 'S12', 'Guntur'),
      ('${DISTRICT}', 'district', 'Dist', 'D', 'S12', 'Guntur'), ('${ALO}', 'alo', 'Alo', 'A', 'S12', 'Guntur');
  `);
  const person = (await t.db.query<{ id: string }>("insert into persons (centre_code, name_en, mobile) values ('S12', 'Nalla Siva Kumar', '9848012345') returning id")).rows[0].id;
  await t.db.query("insert into household_members (person_id, name, relation, dob) values ($1, 'Nalla Padma', 'spouse', '1991-02-10')", [person]);
});

test("only the mobile ending is listed; documents are added, listed and opened by the right officers", async () => {
  const m = (await call<any[]>(REG, "list_dependents"))[0];
  assert.equal(m.mobile_last4, "2345");
  assert.doesNotMatch(JSON.stringify(m), /9848012345/);
  await assert.rejects(call(REG, "add_counselling_file", { member_id: m.id, kind: "aadhaar", evidence_file: "data:text/html;base64,AA==" }), /invalid_file/);
  await call(REG, "add_counselling_file", { member_id: m.id, kind: "aadhaar", evidence_file: "data:application/pdf;base64,JVBERi0=", evidence_name: "aadhaar.pdf" });
  const files = await call<any[]>(COUNSEL, "list_member_files", { member_id: m.id });
  assert.deepEqual([files[0].kind, files[0].source], ["aadhaar", "counselling"]);
  assert.equal((await call(COUNSEL, "get_member_file", { member_id: m.id, source: "counselling", kind: "aadhaar" })).mime, "application/pdf");
  await assert.rejects(call(DISTRICT, "list_member_files", { member_id: m.id }), /not_permitted/);
});

test("a report line opens to references and stages only", async () => {
  const m = (await call<any[]>(REG, "list_dependents"))[0];
  const made = await call(REG, "request_counselling", { member_id: m.id, consent: "true", concern: "Degree after Intermediate", counsellor: "Sowjanya", starts_at: "2027-01-05T10:00", venue: "ILAC centre" });
  const found = await call(DISTRICT, "record_detail", { ref: m.ref });
  assert.equal(found.cases[0].ref, made.ref);
  assert.doesNotMatch(JSON.stringify(found), /Padma|Degree after/);
  assert.equal((await call(DISTRICT, "record_detail", { ref: `${made.ref} / 1` })).cases.length, 1);
});
