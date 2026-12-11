import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { resolveSupabaseConfig } from "@/lib/ha-target";

/** Refreshes the Supabase session cookie and clears any legacy useJava routing cookie. */
export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });
  const cfg = resolveSupabaseConfig();
  if (cfg) {
    const db = createServerClient(cfg.url, cfg.key, {
      cookieOptions: { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production" },
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll: (list) => {
          list.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({ request });
          list.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
        },
      },
    });
    // Verifies the token with the project's public key and refreshes it only when it has expired.
    await db.auth.getClaims();
  }

  if (request.cookies.has("useJava")) {
    response.cookies.delete("useJava");
  }
  return response;
}

export const config = { matcher: ["/((?!_next|brand|secure-sdlc|icon.png|favicon.ico).*)"] };
