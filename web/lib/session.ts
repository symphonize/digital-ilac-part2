import "server-only";
import { redirect } from "next/navigation";
import { cache } from "react";
import { resolveCoreApiUrl } from "./core-api-server";
import { isRole, type Role } from "./roles";
import { configured, supabase } from "./supabase";

export type User = { role: Role; nameEn: string; nameTe: string; centre: { nameEn: string; nameTe: string } | null };

/** The signed-in person as the Core API sees them, or a redirect to sign-in. */
export const requireUser = cache(async (): Promise<User> => {
  if (!configured()) redirect("/signin");
  // The Core API verifies the token, so it is not checked separately here.
  const { data: { session } } = await (await supabase()).auth.getSession();
  if (!session) redirect("/signin");
  const res = await fetch(await resolveCoreApiUrl("/me"), {
    headers: { authorization: `Bearer ${session.access_token}` },
    cache: "no-store",
  });
  if (res.status === 401 || res.status === 403) redirect("/signin?error=1");
  if (!res.ok) throw new Error(`Core API returned ${res.status}`);
  const me = await res.json();
  if (!isRole(me.role)) redirect("/signin?error=1");
  return me as User;
});
