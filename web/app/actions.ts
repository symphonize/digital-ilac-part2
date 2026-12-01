"use server";
import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { emailFor, isAccount } from "@/lib/accounts";
import { CODE_SECONDS, codeMatches, newCode } from "@/lib/code";
import { configured, cookieOptions, supabase } from "@/lib/supabase";

const quickReady = () => configured() && !!process.env.QUICK_SIGNIN_PASSWORD;
const CODE_COOKIE = "signin_code";

async function open(role: string, password: string) {
  const { error } = await (await supabase()).auth.signInWithPassword({ email: emailFor(role), password });
  return !error;
}

/** Quick sign-in, first step: a code for the chosen account. The password never reaches the browser. */
export async function requestCode(role: string): Promise<{ code: string } | { error: true }> {
  if (!isAccount(role) || !quickReady()) return { error: true };
  const { code, sealed } = newCode(role);
  (await cookies()).set(CODE_COOKIE, sealed, { ...cookieOptions, maxAge: CODE_SECONDS });
  return { code };
}

/** Second step: the right code opens a real session for the account. */
export async function verifyCode(role: string, code: string): Promise<{ error: true }> {
  const store = await cookies();
  const sealed = store.get(CODE_COOKIE)?.value ?? "";
  if (!isAccount(role) || !quickReady() || !codeMatches(sealed, role, code)) return { error: true };
  store.delete(CODE_COOKIE);
  if (!(await open(role, process.env.QUICK_SIGNIN_PASSWORD!))) return { error: true };
  redirect("/dashboard");
}

/** Sign-in with a typed username and password. */
export async function signInWithPassword(username: string, password: string): Promise<{ error: true }> {
  const role = username.trim().toLowerCase().replace(/@accounts\.ilac\.local$/, "");
  if (!isAccount(role) || !password || !configured() || !(await open(role, password))) return { error: true };
  redirect("/dashboard");
}

/** Moves a signed-in person to another account from the top bar. Only available with quick sign-in. */
export async function switchRole(form: FormData) {
  const { data } = await (await supabase()).auth.getClaims();
  if (!data) redirect("/signin");
  const role = form.get("role");
  if (!isAccount(role) || !quickReady() || !(await open(role, process.env.QUICK_SIGNIN_PASSWORD!))) redirect("/signin?error=1");
  revalidatePath("/", "layout");
  redirect("/dashboard");
}

export async function signOut() {
  if (configured()) await (await supabase()).auth.signOut({ scope: "local" });
  redirect("/signin");
}

const PREFERENCES: Record<string, string[]> = { lang: ["en", "te"], text: ["sm", "md", "lg"], contrast: ["normal", "high"] };

export async function setPreference(form: FormData) {
  const store = await cookies();
  for (const [name, allowed] of Object.entries(PREFERENCES)) {
    const value = String(form.get(name));
    if (allowed.includes(value)) store.set(name, value, { maxAge: 31536000, sameSite: "lax" });
  }
}
