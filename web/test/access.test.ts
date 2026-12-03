import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { ACCOUNTS } from "../lib/accounts";
import { codeForSlug, slugFor } from "../lib/pages";
import { canOpen, ROLE_LIST, screensFor } from "../lib/roles";

const messages = (l: string) => JSON.parse(readFileSync(new URL(`../messages/${l}.json`, import.meta.url), "utf8"));
const en = messages("en");

test("14 accounts, one per role, and the database knows the same roles", () => {
  assert.deepEqual(ACCOUNTS.map((a) => a.role), ROLE_LIST);
  assert.equal(ROLE_LIST.length, 14);
  const sql = readFileSync(new URL("../../supabase/migrations/0001_identity.sql", import.meta.url), "utf8");
  const enumBody = sql.match(/app_role as enum \(([^)]*)\)/)![1];
  const added = readFileSync(new URL("../../supabase/migrations/0016_alo_role.sql", import.meta.url), "utf8").match(/add value if not exists '(\w+)'/)![1];
  assert.deepEqual([...[...enumBody.matchAll(/'(\w+)'/g)].map((m) => m[1]), added].sort(), [...ROLE_LIST].sort());
});

test("every screen S02-S64 (S35, configuration approval, is retired) belongs to someone and has a unique address", () => {
  const codes = Object.keys(en.screens).slice(1);
  assert.equal(codes.length, 62);
  const used = new Set(ROLE_LIST.flatMap(screensFor));
  assert.deepEqual(codes.filter((c) => !used.has(c)), []);
  for (const c of codes) assert.equal(codeForSlug(slugFor(c)), c);
});

test("worker and employer cannot open staff screens", () => {
  assert.deepEqual(screensFor("worker"), ["S02", "S39", "S43", "S40", "S41", "S42"]);
  assert.deepEqual(screensFor("employer"), ["S02", "S37"]);
  assert.equal(canOpen("worker", "S10"), false);
});

test("Telugu has every English text, and the wording stays production wording", () => {
  const keys = (o: object, p = ""): string[] => Object.entries(o).flatMap(([k, v]) => (typeof v === "string" ? [p + k] : keys(v, `${p}${k}.`)));
  const te = messages("te");
  assert.deepEqual(keys(te), keys(en));
  assert.doesNotMatch(JSON.stringify([en, te]), /\b(demo|dummy|synthetic|mock|sample|simulated|simulation|AI)\b/i);
});
