"use server";
import { cookies } from "next/headers";
import { codeMatches, CODE_SECONDS, newCode } from "@/lib/code";
import { resolveCoreApiUrl } from "@/lib/core-api-server";
import { cookieOptions } from "@/lib/supabase";

export type Status = { status: "registered" | "pending" | "returned" | "rejected"; application_no?: string; applied_on?: string | null; name: string; reg_no: string; aadhaar: string | null; father: string | null; trade: string | null; reg_date: string | null; valid_until: string | null; district: string | null; office: string | null };
export type Answer = { found: Status | null } | { problem: "captchaWrong" | "tooMany" | "failed" };
const COOKIE = "status_captcha";

/** A new captcha: the digits are shown, and a sealed copy is kept to check the answer. */
export async function newCaptcha(): Promise<string> {
  if (!process.env.QUICK_SIGNIN_PASSWORD) return "";
  const { code, sealed } = newCode("captcha");
  (await cookies()).set(COOKIE, sealed, { ...cookieOptions, maxAge: CODE_SECONDS });
  return code;
}

/** The public status check: one search value and the captcha. */
export async function checkStatus(by: string, value: string, captcha: string): Promise<Answer> {
  const store = await cookies();
  const sealed = store.get(COOKIE)?.value ?? "";
  store.delete(COOKIE); // each captcha is used once
  if (process.env.QUICK_SIGNIN_PASSWORD && !codeMatches(sealed, "captcha", captcha.trim())) return { problem: "captchaWrong" };
  try {
    const res = await fetch(await resolveCoreApiUrl("/public/bocw-status"), { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ by, value: value.trim() }), cache: "no-store" });
    if (res.status === 429) return { problem: "tooMany" };
    if (!res.ok) return { problem: "failed" };
    return { found: (await res.json()).data ?? null };
  } catch {
    return { problem: "failed" };
  }
}
