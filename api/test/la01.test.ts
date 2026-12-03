// Form LA-01: one registration for the Registration officer and the Assistant Labour Officer, accepted by the Centre supervisor.
import assert from "node:assert/strict";
import { before, test } from "node:test";
import { database } from "./db.js";

let t: Awaited<ReturnType<typeof database>>;
const id = (n: number) => `00000000-0000-0000-0000-0000000000${String(n).padStart(2, "0")}`;
const [REG, ALO, SUP, FAR] = [1, 2, 3, 4].map(id);
const call = async <T = any>(who: string, fn: string, args: object = {}) =>
  (await t.as<{ r: T }>(who, `select public.${fn}($1::jsonb) as r`, [JSON.stringify(args)]))[0].r;

const desk = (name: string, mobile: string, request: number) => ({
  request_id: id(request), name_en: name, mobile, dob: "1990-02-01", gender: "male", address: "Main Road, Mangalagiri", occupation: "Mason",
  consent_registration: "true", preferred_language: "te", service_needs: "Welfare assistance", notice_date: "2026-12-01",
  lawful_basis: "Consent", next_action: "Collect identity proof", review_date: "2026-12-15", acknowledged_by: name, relationship: "Self",
});
const form = {
  kind: "new", name: "Pilli Lakshmi Devi", father_name: "Pilli Rao", gender: "female", dob: "1992-04-10", phone: "9000011103",
  religion: "hindu", caste: "bc", sub_caste: "x", marital_status: "married", aadhaar: "123412341234", ifsc: "SBIN0001234", account: "1234567890", account_again: "1234567890",
  account_name: "Pilli Lakshmi Devi", state: "Andhra Pradesh", district: "Guntur", mandal: "Mangalagiri", village: "Nidamarru", pincode: "522503",
  trade: "mason", training: "no", work_pincode: "522503", years: "1", payment_mode: "upi", declaration_accepted: "true",
  family: JSON.stringify([{ name: "Pilli Anil", relation: "father", dob: "1965-01-01", nominee: "yes", share: "100" }]),
  file_photo: "data:image/png;base64,iVBORw0KGgo=", file_signature: "data:image/png;base64,iVBORw0KGgo=", file_declaration: "data:application/pdf;base64,JVBERi0=",
};

before(async () => {
  t = await database();
  await t.db.exec(`
    insert into centres values ('S12', 'A', 'A', 'Guntur'), ('S09', 'B', 'B', 'NTR');
    insert into auth.users select ('00000000-0000-0000-0000-0000000000' || lpad(n::text, 2, '0'))::uuid from generate_series(1, 4) n;
    insert into profiles (id, role, name_en, name_te, centre_code, district) values
      ('${REG}', 'registration', 'Reg', 'R', 'S12', 'Guntur'), ('${ALO}', 'alo', 'Alo', 'A', 'S12', 'Guntur'),
      ('${SUP}', 'supervisor', 'Sup', 'S', 'S12', 'Guntur'), ('${FAR}', 'alo', 'Far', 'F', 'S09', 'NTR');
  `);
});

test("both officers register the same way: a Worker ID, provisional, accepted only by the supervisor", async () => {
  for (const [who, name, mobile, request] of [[REG, "Kota Ramu", "9000011101", 11], [ALO, "Vadde Nageswara Rao", "9000011102", 12]] as const) {
    const made = await call(who, "register_person", desk(name, mobile, request));
    assert.match(made.ref, /\d/);
    await call(who, "add_member", { person_id: made.id, name: "Family Member", relation: "spouse", service_requested: "Health check", next_action: "Visit on Monday" });
    const record = await call(who, "get_person", { id: made.id });
    assert.deepEqual([record.person.status, record.person.la01.prepared.name, record.person.la01.service_needs], ["provisional", who === REG ? "Reg" : "Alo", "Welfare assistance"]);
    assert.equal(record.members[0].service_requested, "Health check");
    await assert.rejects(call(who, "verify_person", { person_id: made.id }), /not_permitted/);
    await call(who, "set_document", { person_id: made.id, kind: "identity", status: "received" });
    await call(SUP, "set_document", { person_id: made.id, kind: "identity", status: "verified" });
    await call(SUP, "verify_person", { person_id: made.id });
    const after = await call(SUP, "get_person", { id: made.id });
    assert.deepEqual([after.person.status, after.person.la01.verified.name], ["verified", "Sup"]);
    await assert.rejects(call(who, "save_la01", { person_id: made.id, service_needs: "Changed" }), /wrong_stage/);
    assert.equal(await call(FAR, "get_person", { id: made.id }), null);
  }
});

test("a new Form XXVII worker is provisional with a Worker ID and a visible application number", async () => {
  const sent = await call(ALO, "submit_bocw", form);
  const [row] = (await call<any[]>(SUP, "list_persons", { q: sent.worker_no }));
  assert.deepEqual([row.status, row.bocw_app.worker_no, row.bocw_app.status], ["provisional", sent.worker_no, "pending"]);
  const record = await call(SUP, "get_person", { id: row.id });
  assert.equal(record.documents.length, 4);
  assert.equal(record.members[0].relation, "parent");
  assert.equal(record.person.la01.prepared.name, "Alo");
  await call(ALO, "set_document", { person_id: row.id, kind: "identity", status: "received" });
  await call(SUP, "set_document", { person_id: row.id, kind: "identity", status: "verified" });
  await call(SUP, "verify_person", { person_id: row.id });
  assert.equal((await call(SUP, "get_person", { id: row.id })).person.status, "verified");
});

test("one approval: the supervisor's decision issues the BOCW number and accepts the worker; extra fields are asked", async () => {
  await t.db.exec(`update config_versions set value = value || '{"extra":[{"key":"x_site","label_en":"Site","label_te":"Site","required":true}]}' where key = 'intake' and status = 'active'`);
  const next = { ...form, name: "Jonnalagadda Saritha", account_name: "Jonnalagadda Saritha", phone: "9000011105", dob: "1988-09-09", aadhaar: "123412349999" };
  await assert.rejects(call(REG, "submit_bocw", next), /missing_fields:Site/);
  const sent = await call(REG, "submit_bocw", { ...next, extra_x_site: "Block C" });
  await assert.rejects(call(ALO, "decide_bocw", { application_id: sent.id, decision: "approved" }), /not_permitted/);
  const open = await call(SUP, "list_duplicates");
  const person = (await call<any[]>(SUP, "list_persons", { q: sent.worker_no }))[0];
  for (const c of open.filter((c: any) => c.status === "open" && c.new.id === person.id)) await call(SUP, "decide_duplicate", { case_id: c.id, decision: "separate", reason: "Different people" });
  await call(SUP, "decide_bocw", { application_id: sent.id, decision: "approved" });
  const after = await call(SUP, "get_person", { id: person.id });
  assert.deepEqual([after.person.status, after.person.bocw_status, after.person.extra.x_site, after.bocw_app.status], ["verified", "registered", "Block C", "approved"]);
  assert.ok(after.person.bocw_number);
});
