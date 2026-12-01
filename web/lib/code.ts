import { createHmac, randomInt, timingSafeEqual } from "node:crypto";

// The sign-in code step. The code is shown on the same screen, so it adds no security and is not
// multi-factor authentication; replace it with a code sent to the person before real use.
export const CODE_SECONDS = 300;

const sign = (role: string, expires: number, code: string) =>
  createHmac("sha256", process.env.QUICK_SIGNIN_PASSWORD!).update(`${role}.${expires}.${code}`).digest("hex");

/** A new six-digit code and the sealed value kept in a cookie to check it. */
export function newCode(role: string, now = Date.now()) {
  const code = String(randomInt(0, 1_000_000)).padStart(6, "0");
  const expires = now + CODE_SECONDS * 1000;
  return { code, sealed: `${role}.${expires}.${sign(role, expires, code)}` };
}

export function codeMatches(sealed: string, role: string, code: string, now = Date.now()) {
  const [forRole, expires, mac] = sealed.split(".");
  if (forRole !== role || !mac || !(Number(expires) > now)) return false;
  const expected = Buffer.from(sign(role, Number(expires), code));
  const given = Buffer.from(mac);
  return given.length === expected.length && timingSafeEqual(given, expected);
}
