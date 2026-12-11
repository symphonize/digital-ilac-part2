import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { resolveSupabaseConfig } from "./ha-target";

export const configured = () => !!resolveSupabaseConfig();

export const cookieOptions = { httpOnly: true, sameSite: "lax" as const, secure: process.env.NODE_ENV === "production" };

export async function supabase() {
  const cfg = resolveSupabaseConfig();
  if (!cfg) throw new Error("SUPABASE_URL and SUPABASE_ANON_KEY are required");
  const store = await cookies();
  return createServerClient(cfg.url, cfg.key, {
    cookieOptions,
    cookies: {
      getAll: () => store.getAll(),
      setAll: (list) => {
        // Server components cannot write cookies; proxy.ts refreshes the session for them.
        try { list.forEach(({ name, value, options }) => store.set(name, value, options)); } catch {}
      },
    },
  });
}
