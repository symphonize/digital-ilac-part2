import assert from "node:assert/strict";
import { test } from "node:test";
import { coreApiUrl, resolveCoreApiBase } from "../lib/core-api";

test("coreApiUrl joins paths safely across localhost, trailing slashes, and internal prefixes", () => {
  assert.equal(coreApiUrl("/me", "http://localhost:4000"), "http://localhost:4000/me");
  assert.equal(coreApiUrl("/rpc/list_persons", "https://internal.vercel.app/"), "https://internal.vercel.app/rpc/list_persons");
  assert.equal(coreApiUrl("me", "https://internal.vercel.app/_/api/"), "https://internal.vercel.app/_/api/me");
  assert.equal(coreApiUrl("/me", "https://internal.vercel.app/_/api"), "https://internal.vercel.app/_/api/me");
});

test("coreApiUrl throws when CORE_API_URL is missing or empty", () => {
  const prev = process.env.CORE_API_URL;
  delete process.env.CORE_API_URL;
  try {
    assert.throws(() => coreApiUrl("/me"), /CORE_API_URL is required/);
    assert.throws(() => coreApiUrl("/me", ""), /CORE_API_URL is required/);
  } finally {
    if (prev !== undefined) process.env.CORE_API_URL = prev;
  }
});

test("resolveCoreApiBase routes to Express by default and Java Spring Boot only when useJava is true", () => {
  const env = { CORE_API_URL: "http://localhost:4000", JAVA_CORE_API_URL: "http://localhost:8080" };
  assert.equal(resolveCoreApiBase(false, env), "http://localhost:4000");
  assert.equal(resolveCoreApiBase(true, env), "http://localhost:8080");
  assert.equal(resolveCoreApiBase(true, { CORE_API_URL: "http://localhost:4000" }), "http://127.0.0.1:8080");
});

