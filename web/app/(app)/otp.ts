"use server";
// The code for a counselling request. No message service is connected: the code is returned to the screen that asked.
import { cookies } from "next/headers";
import { codeMatches, CODE_SECONDS, newCode } from "@/lib/code";
import { requireUser } from "@/lib/session";
import { cookieOptions } from "@/lib/supabase";

const COOKIE = "request_code";

export async function sendCode(member: string): Promise<string> {
  await requireUser();
  if (!process.env.QUICK_SIGNIN_PASSWORD) return "";
  const { code, sealed } = newCode(`request-${member}`);
  (await cookies()).set(COOKIE, sealed, { ...cookieOptions, maxAge: CODE_SECONDS });
  return code;
}

export async function checkCode(member: string, code: string): Promise<boolean> {
  if (!process.env.QUICK_SIGNIN_PASSWORD) return false;
  return codeMatches((await cookies()).get(COOKIE)?.value ?? "", `request-${member}`, code.trim());
}
