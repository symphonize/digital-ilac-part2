import "server-only";
import { redirect } from "next/navigation";
import { resolveCoreApiUrl } from "./core-api-server";
import { supabase } from "./supabase";

export type Failure = { error: string; fields?: string[] };

/** Calls the Core API as the signed-in person. Rule failures come back; faults are thrown. */
export async function call<T>(name: string, args: object = {}): Promise<{ data: T } | Failure> {
  const { data: { session } } = await (await supabase()).auth.getSession();
  if (!session) redirect("/signin");
  const res = await fetch(await resolveCoreApiUrl(`/rpc/${name}`), {
    method: "POST",
    headers: { authorization: `Bearer ${session.access_token}`, "content-type": "application/json" },
    body: JSON.stringify(args),
    cache: "no-store",
  });
  if (res.status === 401) redirect("/signin");
  if (res.status >= 500) throw new Error(`Core API returned ${res.status} for ${name}`);
  return res.json();
}

/** For pages: the data, or an error page. */
export async function read<T>(name: string, args: object = {}): Promise<T> {
  const result = await call<T>(name, args);
  if ("error" in result) throw new Error(`${name}: ${result.error}`);
  return result.data;
}
