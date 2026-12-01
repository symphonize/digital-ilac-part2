import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

export const configured = () => !!(process.env.SUPABASE_URL && process.env.SUPABASE_ANON_KEY);

export const cookieOptions = { httpOnly: true, sameSite: "lax" as const, secure: process.env.NODE_ENV === "production" };

export async function supabase() {
  const store = await cookies();
  return createServerClient(process.env.SUPABASE_URL!, process.env.SUPABASE_ANON_KEY!, {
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
