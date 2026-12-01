import assert from "node:assert/strict";
import { test } from "node:test";
import type { SupabaseClient } from "@supabase/supabase-js";
import { createApp } from "../src/app.js";

async function post(name: string, error: object | null, body: unknown = {}, headers: Record<string, string> = { authorization: "Bearer t" }) {
  const called: string[] = [];
  const server = createApp(() => ({ rpc: async (fn: string) => (called.push(fn), { data: error ? null : [1], error }) }) as unknown as SupabaseClient).listen(0);
  const { port } = server.address() as { port: number };
  try {
    const res = await fetch(`http://127.0.0.1:${port}/rpc/${name}`, { method: "POST", headers: { "content-type": "application/json", ...headers }, body: JSON.stringify(body) });
    return { status: res.status, body: await res.json(), called };
  } finally {
    server.close();
  }
}

test("needs a token, a listed function and an object body", async () => {
  assert.equal((await post("list_persons", null, {}, {})).status, 401);
  const hidden = await post("require_role", null);
  assert.equal(hidden.status, 404);
  assert.deepEqual(hidden.called, []);
  assert.equal((await post("list_persons", null, [1])).status, 400);
  assert.deepEqual((await post("list_persons", null)).body, { data: [1] });
});

test("database rules become clear answers without leaking detail", async (t) => {
  t.mock.method(console, "error", () => {});
  const missing = await post("register_person", { code: "P0001", message: "missing_fields:gender,mobile" });
  assert.deepEqual([missing.status, missing.body], [422, { error: "missing_fields", fields: ["gender", "mobile"] }]);
  assert.equal((await post("register_person", { code: "42501", message: "permission denied for table x" })).status, 403);
  assert.deepEqual((await post("add_member", { code: "23514", message: "violates check on secret_column" })).body, { error: "invalid_value" });
  assert.deepEqual((await post("get_person", { code: "XX000", message: "internal secret" })).body, { error: "server_error" });
});
