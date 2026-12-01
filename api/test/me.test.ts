import assert from "node:assert/strict";
import { test } from "node:test";
import type { SupabaseClient } from "@supabase/supabase-js";
import { createApp } from "../src/app.js";

function fake(user: object | null, profile: object | null, fail = false) {
  return () => ({
    auth: { getClaims: async () => ({ data: user ? { claims: { sub: "1" } } : null, error: user ? null : new Error("bad token") }) },
    from: () => ({ select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: profile, error: fail ? new Error("secret detail") : null }) }) }) }),
  }) as unknown as SupabaseClient;
}

async function me(client: ReturnType<typeof fake>, headers: Record<string, string> = { authorization: "Bearer t" }) {
  const server = createApp(client).listen(0);
  const { port } = server.address() as { port: number };
  try {
    const res = await fetch(`http://127.0.0.1:${port}/me`, { headers });
    return { status: res.status, body: await res.text() };
  } finally {
    server.close();
  }
}

const profile = { role: "worker", name_en: "N", name_te: "న", active: true, centre: null };

test("no token, or a rejected token, is 401", async () => {
  assert.equal((await me(fake({ id: "1" }, profile), {})).status, 401);
  assert.equal((await me(fake(null, profile))).status, 401);
});

test("a signed-in user without an active profile is 403", async () => {
  assert.equal((await me(fake({ id: "1" }, null))).status, 403);
  assert.equal((await me(fake({ id: "1" }, { ...profile, active: false }))).status, 403);
});

test("returns the caller's role", async () => {
  const r = await me(fake({ id: "1" }, profile));
  assert.equal(r.status, 200);
  assert.equal(JSON.parse(r.body).role, "worker");
});

test("database errors are not echoed to the caller", async (t) => {
  t.mock.method(console, "error", () => {});
  const r = await me(fake({ id: "1" }, null, true));
  assert.equal(r.status, 500);
  assert.doesNotMatch(r.body, /secret detail/);
});
