// Construction worker registration (Form XXVII) and the Assistant Labour Officer's decisions.
import assert from "node:assert/strict";
import { before, test } from "node:test";
import { database } from "./db.js";

let t: Awaited<ReturnType<typeof database>>;
const id = (n: number) => `00000000-0000-0000-0000-0000000000${String(n).padStart(2, "0")}`;
const [REG, ALO, SUP, WORKER] = [1, 2, 3, 4].map(id);
const call = async <T = any>(who: string | null, fn: string, args: object = {}) =>
  (await t.as<{ r: T }>(who, `select public.${fn}($1::jsonb) as r`, [JSON.stringify(args)]))[0].r;
const no = (p: Promise<unknown>, what: RegExp) => assert.rejects(p, what);
const dob = (age: number) => `${new Date().getFullYear() - age}-01-01`;
const png = "data:image/png;base64,iVBORw0KGgo=";
const pdf = "data:application/pdf;base64,JVBERi0xLjQ=";
const family = (over: object = {}) => JSON.stringify([{ name: "Nalla Padma", relation: "spouse", dob: "1991-02-10", aadhaar: "123412341234", nominee: "yes", share: "100", ...over }]);
const form = (over: object = {}) => ({
  kind: "new", name: "Kota Ramu", father_name: "Kota Rao", gender: "male", dob: dob(35), phone: "9876500011", religion: "Hindu", caste: "BC-B", sub_caste: "Other", marital_status: "married",
  aadhaar: "367757522490", family: family(), ifsc: "SBIN0001184", account: "32104623873", account_again: "32104623873", account_name: "Kota Ramu",
  state: "Andhra Pradesh", district: "Guntur", mandal: "Mangalagiri", village: "Mangalagiri", pincode: "522503", trade: "Mason", training: "yes", work_pincode: "522503",
  years: "5", payment_mode: "upi", declaration_accepted: "true", file_photo: png, file_signature: png, file_declaration: pdf, ...over,
});

before(async () => {
  t = await database();
  await t.db.exec(`
    insert into centres values ('S12', 'A', 'A', 'Guntur');
    insert into auth.users select ('00000000-0000-0000-0000-0000000000' || lpad(n::text, 2, '0'))::uuid from generate_series(1, 4) n;
    insert into profiles (id, role, name_en, name_te, centre_code) values
      ('${REG}', 'registration', 'Reg', 'R', 'S12'), ('${ALO}', 'alo', 'Officer', 'O', 'S12'), ('${SUP}', 'supervisor', 'Sup', 'S', 'S12'), ('${WORKER}', 'worker', 'W', 'W', 'S12');
  `);
});

let app: string, person: string;

test("Form XXVII checks age, nominee shares, bank and files, and takes ₹50 once plus ₹12 a year", async () => {
  await no(call(REG, "submit_bocw", form({ dob: dob(62) })), /age_not_eligible/);
  await no(call(REG, "submit_bocw", form({ family: family({ share: "60" }) })), /nominee_share/);
  await no(call(REG, "submit_bocw", form({ account_again: "1" })), /account_mismatch/);
  await no(call(REG, "submit_bocw", form({ aadhaar: "123" })), /invalid_aadhaar/);
  await no(call(REG, "submit_bocw", form({ file_declaration: "" })), /missing_fields:file_declaration/);
  await no(call(REG, "submit_bocw", form({ dob: dob(58), years: "5" })), /invalid_years/);
  await no(call(SUP, "submit_bocw", form()), /not_permitted/);
  const made = await call(REG, "submit_bocw", form());
  app = made.id;
  assert.match(made.worker_no, /^BOCREG-GTR-\d{4}-\d+$/);
  const got = await call(ALO, "get_bocw", { id: app });
  person = got.person_id;
  assert.deepEqual([got.status, got.amount, got.form.aadhaar, got.form.account], ["pending", 110, "XXXXXXXX2490", "XXXXXXX3873"]);
  assert.match(got.payments[0].txn, /^LB\d{13}$/);
  assert.doesNotMatch(JSON.stringify(got), /367757522490|32104623873|123412341234/);
});

test("only the Assistant Labour Officer decides; a returned application is corrected and sent again", async () => {
  await no(call(ALO, "decide_bocw", { application_id: app, decision: "approved" }), /not_permitted/);
  await no(call(REG, "decide_bocw", { application_id: app, decision: "approved" }), /not_permitted/);
  await no(call(SUP, "decide_bocw", { application_id: app, decision: "returned" }), /reason_required/);
  await call(SUP, "decide_bocw", { application_id: app, decision: "returned", remarks: "Photo is not clear" });
  await call(REG, "submit_bocw", { ...form({ aadhaar: "", account: "", account_again: "", years: "", payment_mode: "" }), id: app });
  await call(SUP, "decide_bocw", { application_id: app, decision: "approved" });
  const got = await call(ALO, "get_bocw", { id: app });
  assert.match(got.reg_no, /^ALOMGL1\/GTR\/\d{4}\/\d+$/);
  assert.deepEqual([got.form.aadhaar, got.years, got.payments.length], ["XXXXXXXX2490", 5, 1]);
  const rec = await t.db.query<any>(`select bocw_status, bocw_number from persons where id = '${person}'`);
  assert.deepEqual(rec.rows[0], { bocw_status: "registered", bocw_number: got.reg_no });
  await no(call(SUP, "decide_bocw", { application_id: app, decision: "rejected", remarks: "Too late" }), /already_decided/);
  await no(call(REG, "submit_bocw", form({ person_id: person })), /already_registered/);
});

test("renewal opens only after expiry, costs ₹12 a year and runs to 31 March once approved", async () => {
  await no(call(REG, "renew_registration", { person_id: person, years: "2", payment_mode: "upi", declaration_accepted: "true" }), /renewal_not_due/);
  await t.db.exec(`update persons set bocw_valid_until = current_date - 1, bocw_status = 'lapsed' where id = '${person}'`);
  const r = await call(REG, "renew_registration", { person_id: person, years: "2", payment_mode: "upi", declaration_accepted: "true" });
  await call(SUP, "decide_bocw", { application_id: r.id, decision: "approved" });
  const got = await call(ALO, "get_bocw", { id: r.id });
  assert.equal(got.amount, 24);
  assert.match(String(got.valid_until), /-03-31$/);
});

test("legacy registration keeps the old number; removal needs remarks; the public check needs number and mobile", async () => {
  const made = await call(ALO, "submit_bocw", form({ kind: "legacy", name: "Chinta Rao", aadhaar: "555566667777", phone: "9876500022", old_reg_id: "ALOKKLU/2021/02095", old_reg_date: "2021-03-01", old_valid_until: "2025-03-31", file_old_card: pdf, years: "" }));
  await call(SUP, "decide_bocw", { application_id: made.id, decision: "approved" });
  const got = await call(ALO, "get_bocw", { id: made.id });
  assert.deepEqual([got.reg_no, got.amount, got.payments.length], ["ALOKKLU/2021/02095", 0, 0]);
  assert.equal((await call<any[]>(ALO, "find_bocw_workers", { list: "due" })).length, 1);
  // Check Worker Status: the manual's three searches and its nine particulars.
  const seen = await call(null, "check_bocw_status", { by: "registration", value: "ALOKKLU/2021/02095" });
  assert.deepEqual(Object.keys(seen).sort(), ["aadhaar", "district", "father", "name", "office", "reg_date", "reg_no", "status", "trade", "valid_until"]);
  assert.deepEqual([seen.name, seen.father, seen.aadhaar], ["Chinta Rao", "Kota Rao", "XXXXXXXX7777"]);
  assert.equal((await call(null, "check_bocw_status", { by: "mobile", value: "9876500022" })).reg_no, "ALOKKLU/2021/02095");
  assert.ok(await call(null, "check_bocw_status", { by: "aadhaar", value: "555566667777" }));
  assert.equal(await call(null, "check_bocw_status", { by: "aadhaar", value: "999999999999" }), null);
  assert.equal(await call(null, "check_bocw_status", { by: "mobile", value: "9000000000" }), null);
  await no(call(null, "submit_bocw", form()), /permission denied/);
  await no(call(REG, "submit_bocw_form", form()), /permission denied/);
  await no(call(null, "list_bocw"), /permission denied/);
  await no(call(REG, "remove_bocw", { person_id: got.person_id, remarks: "Duplicate entry" }), /not_permitted/);
  await no(call(ALO, "remove_bocw", { person_id: got.person_id }), /reason_required/);
  await call(ALO, "remove_bocw", { person_id: got.person_id, remarks: "Duplicate entry" });
  assert.equal((await call(ALO, "list_bocw")).counts.registered, 1);
});
