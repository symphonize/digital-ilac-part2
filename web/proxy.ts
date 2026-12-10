import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

/** Refreshes the Supabase session cookie and persists ?useJava=true|false routing preference. */
export async function proxy(request: NextRequest) {
  const useJavaParam = request.nextUrl.searchParams.get("useJava");
  const requestHeaders = new Headers(request.headers);
  if (useJavaParam === "true" || useJavaParam === "false") {
    requestHeaders.set("x-use-java", useJavaParam);
  }

  let response = NextResponse.next({ request: { headers: requestHeaders } });
  const { SUPABASE_URL: url, SUPABASE_ANON_KEY: key } = process.env;
  if (url && key) {
    const db = createServerClient(url, key, {
      cookieOptions: { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production" },
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll: (list) => {
          list.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({ request: { headers: requestHeaders } });
          list.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
        },
      },
    });
    // Verifies the token with the project's public key and refreshes it only when it has expired.
    await db.auth.getClaims();
  }

  if (useJavaParam === "true") {
    response.cookies.set("useJava", "true", { path: "/", sameSite: "lax", httpOnly: false });
  } else if (useJavaParam === "false") {
    response.cookies.delete("useJava");
  }
  return response;
}

export const config = { matcher: ["/((?!_next|brand|icon.png|favicon.ico).*)"] };
