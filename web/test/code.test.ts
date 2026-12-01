import assert from "node:assert/strict";
import { test } from "node:test";
import { codeMatches, newCode } from "../lib/code";

process.env.QUICK_SIGNIN_PASSWORD = "test-password-for-codes";

test("a sign-in code works once for its role, until it expires", () => {
  const { code, sealed } = newCode("worker", 1000);
  assert.match(code, /^\d{6}$/);
  assert.equal(codeMatches(sealed, "worker", code, 2000), true);
  assert.equal(codeMatches(sealed, "admin", code, 2000), false);
  assert.equal(codeMatches(sealed, "worker", code === "000000" ? "000001" : "000000", 2000), false);
  assert.equal(codeMatches(sealed, "worker", code, 1000 + 301_000), false);
  assert.equal(codeMatches("", "worker", code, 2000), false);
});
