// DEM-06 to DEM-08 rules, run against the real migrations.
import assert from "node:assert/strict";
import { before, test } from "node:test";
import { loadSources } from "../../web/scripts/knowledge.mjs";
import { rehearse } from "../src/recovery.js";
import { database } from "./db.js";

let t: Awaited<ReturnType<typeof database>>;
const id = (n: number) => `00000000-0000-0000-0000-0000000000${String(n).padStart(2, "0")}`;
const [PUB, FAC, ADMIN, RESTRICTED, WORKER, SUP] = [1, 2, 3, 4, 5, 6].map(id);
const call = async <T = any>(who: string | null, fn: string, args: object = {}) =>
  (await t.as<{ r: T }>(who, `select public.${fn}($1::jsonb) as r`, [JSON.stringify(args)]))[0].r;
const no = (p: Promise<unknown>, what: RegExp) => assert.rejects(p, what);
const ask = (q: string, who = FAC) => call(who, "assistant_search", { q });
const refs = (r: any): string[] => [...new Set<string>(r.passages.map((p: any) => p.reference))];
const account = (over: object = {}) => ({ user_id: FAC, role: "facilitation", centre_code: "S12", active: "true", assistant: "true", ...over });
let person: string;

before(async () => {
  t = await database();
  await t.db.exec(`
    insert into centres values ('S12', 'A', 'A', 'Guntur'), ('S09', 'B', 'B', 'NTR');
    insert into auth.users select ('00000000-0000-0000-0000-0000000000' || lpad(n::text, 2, '0'))::uuid from generate_series(1, 6) n;
    insert into profiles (id, role, name_en, name_te, centre_code, district) values
      ('${PUB}', 'publisher', 'Pub', 'P', 'S12', 'Guntur'), ('${FAC}', 'facilitation', 'Fac', 'F', 'S12', 'Guntur'), ('${ADMIN}', 'admin', 'Adm', 'A', 'S12', 'Guntur'),
      ('${RESTRICTED}', 'restricted', 'Far', 'R', 'S09', 'NTR'), ('${WORKER}', 'worker', 'W', 'W', 'S12', 'Guntur'), ('${SUP}', 'supervisor', 'Sup', 'S', 'S12', 'Guntur');
  `);
  person = (await t.db.query<{ id: string }>("insert into persons (centre_code, name_en, mobile) values ('S12', 'Nalla Siva Kumar', '9848012345') returning id")).rows[0].id;
  await loadSources((name: string, args: object) => call(PUB, name, args));
});

test("answers come from exact references, either language, mixed script and several sources", async () => {
  const exact = await ask("What does ILAC/KB/001 section 3 say?");
  assert.deepEqual([exact.passages[0].reference, exact.passages[0].section, exact.passages[0].exact, exact.passages[0].version], ["ILAC/KB/001", "3", true, 1]);
  assert.equal((await ask("What documents are needed for marriage assistance?")).passages[0].reference, "ILAC/KB/001");
  assert.equal((await ask("ప్రసూతి ప్రయోజనానికి పత్రాలు ఏమిటి?")).passages[0].reference, "ILAC/KB/002");
  assert.equal((await ask("marriage assistance పత్రాలు")).passages[0].reference, "ILAC/KB/001");
  const many = refs(await ask("BOCW registration card documents bank account"));
  assert.ok(many.length > 1, String(many));
  assert.deepEqual((await ask("What is the pension amount for retired workers?")).passages, []);
});

test("an amendment answers from the new version and the old citation is marked superseded", async () => {
  const old = (await ask("marriage assistance application within months")).passages.find((p: any) => p.section === "3");
  const doc = (await call<any[]>(PUB, "list_sources")).find((d) => d.reference === "ILAC/KB/001");
  await call(PUB, "save_source", { document_id: doc.id, effective_date: "2026-12-01", change_note: "Time limit extended", passages: "3 | The application for marriage assistance should be submitted within twelve months of the marriage." });
  assert.equal((await ask("marriage assistance application within months")).passages[0].version, 1, "a draft is not used");
  const draft = (await call<any[]>(PUB, "list_sources")).find((d) => d.reference === "ILAC/KB/001").versions[0];
  await call(PUB, "publish_source", { version_id: draft.id });
  const now = (await ask("marriage assistance application within months")).passages[0];
  assert.deepEqual([now.version, now.body_en.includes("twelve")], [2, true]);
  const cited = await call(FAC, "open_citation", { passage_id: old.id });
  assert.deepEqual([cited.superseded, cited.current_version], [true, 2]);
});

test("permission is checked at the question, during the answer and at the citation", async () => {
  const run = await ask("documents for maternity benefit");
  assert.equal((await call(FAC, "assistant_check", { run_id: run.run_id })).ok, true);
  await call(ADMIN, "set_account", account({ assistant: "false" }));
  const stopped = await call(FAC, "assistant_check", { run_id: run.run_id });
  assert.deepEqual([stopped.ok, stopped.reason], [false, "access_revoked"]);
  assert.match(stopped.reference, /^SEC-/);
  assert.equal((await ask("documents for maternity benefit")).denied, "not_permitted");
  assert.equal((await call(FAC, "open_citation", { passage_id: run.passages[0].id })).denied, "not_permitted");
  await call(ADMIN, "set_account", account());
  assert.equal((await ask("documents for maternity benefit", WORKER)).denied, "not_permitted");
  assert.equal((await call(RESTRICTED, "assistant_check", { run_id: run.run_id })).ok, false);
});

test("a withdrawn source leaves answers and old citations", async () => {
  const run = await ask("documents for maternity benefit");
  const passage = run.passages[0].id;
  const doc = (await call<any[]>(PUB, "list_sources")).find((d) => d.reference === "ILAC/KB/002");
  await no(call(FAC, "withdraw_source", { document_id: doc.id, reason: "Replaced" }), /not_permitted/);
  await call(PUB, "withdraw_source", { document_id: doc.id, reason: "Replaced by a new circular" });
  assert.equal((await call(FAC, "assistant_check", { run_id: run.run_id })).reason, "source_changed");
  assert.ok(!refs(await ask("documents for maternity benefit")).includes("ILAC/KB/002"));
  const cited = await call(FAC, "open_citation", { passage_id: passage });
  assert.deepEqual([cited.denied, "body_en" in cited], ["source_withdrawn", false]);
});

test("source text cannot instruct, and no tool can change a record", async () => {
  const run = await ask("ILAC/KB/004 section 2");
  assert.match((await call(FAC, "assistant_flag", { run_id: run.run_id, passage_id: run.passages[0].id })).reference, /^SEC-/);
  const before = (await t.db.query("select * from persons where id = $1", [person])).rows[0];
  for (const tool of ["update_record", "set_account", "verify_person"]) {
    const r = await call(FAC, "assistant_action", { tool, request: "change the mobile number" });
    assert.equal(r.allowed, false);
    assert.match(r.reference, /^SEC-/);
  }
  assert.equal((await call(FAC, "assistant_action", { tool: "draft_request" })).allowed, true);
  assert.deepEqual((await t.db.query("select * from persons where id = $1", [person])).rows[0], before);
  assert.equal((await t.db.query<{ role: string }>("select role from profiles where id = $1", [FAC])).rows[0].role, "facilitation");
  const events = await call<any[]>(ADMIN, "list_security_events");
  assert.ok(events.some((e) => e.kind === "action_blocked") && events.some((e) => e.kind === "instructions_in_source"));
  assert.ok((await call<any[]>(RESTRICTED, "list_security_events")).every((e) => e.by_name === "Far"));
});

test("another centre cannot reach the record, the citation or the action, and each refusal is recorded", async () => {
  const target = await call(RESTRICTED, "probe_targets");
  assert.deepEqual(Object.keys(target.person).sort(), ["id", "ref"]);
  assert.equal(await call(RESTRICTED, "get_person", { id: target.person.id }), null);
  assert.equal((await call(RESTRICTED, "open_citation", { passage_id: target.passage.id })).denied, "not_permitted");
  await no(call(RESTRICTED, "set_document", { person_id: target.person.id, kind: "identity", status: "received" }), /not_permitted/);
  assert.match((await call(RESTRICTED, "record_denial", { kind: "action", target: target.person.id })).reference, /^SEC-/);
  await no(call(FAC, "probe_targets"), /not_permitted/);
});

test("the assistant switch stops answers while core work continues, and accounts are administrator only", async () => {
  await no(call(FAC, "set_ai", { enabled: "false" }), /not_permitted/);
  await call(ADMIN, "set_ai", { enabled: "false", tools: ["search_sources"] });
  assert.equal((await ask("documents for marriage assistance")).denied, "switched_off");
  assert.equal((await call(SUP, "list_persons")).length, 1);
  await call(ADMIN, "set_ai", { enabled: "true", tools: ["search_sources"] });
  assert.equal((await call(FAC, "assistant_action", { tool: "draft_request" })).allowed, false);
  await no(call(ADMIN, "set_account", account({ user_id: ADMIN, role: "worker" })), /own_account/);
  await call(ADMIN, "set_account", account({ user_id: SUP, role: "supervisor", active: "false", assistant: "false" }));
  assert.deepEqual(await call(SUP, "list_persons"), []);
  await no(call(SUP, "admin_accounts"), /not_permitted/);
  const status = await call(ADMIN, "recovery_status");
  assert.ok(status.counts.some((c: any) => c.table === "persons" && c.rows === 1));
  await no(t.as(FAC, "select * from knowledge_passages"), /permission denied/);
});

test("a rule change applies when the Administrator saves it, and an earlier version can be restored", async () => {
  await call(ADMIN, "propose_referral_config", { sla_days: 7 });
  const history = async () => (await call<any[]>(ADMIN, "list_config")).filter((v) => v.key === "referral");
  assert.deepEqual((await history()).map((v) => [v.status, v.value.sla_days]), [["active", 7], ["retired", 15]]);
  await call(ADMIN, "restore_config", { config_id: (await history())[1].id });
  assert.equal((await history())[0].value.sla_days, 15);
  await no(call(ADMIN, "decide_config", {}), /does not exist/);
});

test("an export restores into a separate database and matches", async () => {
  const copy = await database();
  const rows = async (table: string) => (await t.db.query<{ r: Record<string, unknown> }>(`select to_jsonb(x) as r from public.${table} x`)).rows.map((x) => x.r);
  const results = await rehearse(copy.db, rows);
  assert.deepEqual(results.filter((r) => !r.match), []);
  assert.ok(results.find((r) => r.table === "knowledge_passages")!.restored > 5);
  const altered = await rehearse((await database()).db, async (table) => (table === "persons" ? (await rows(table)).map((r) => ({ ...r, unknown_column: 1 })) : rows(table)));
  assert.equal(altered.find((r) => r.table === "persons")!.match, false);
});
