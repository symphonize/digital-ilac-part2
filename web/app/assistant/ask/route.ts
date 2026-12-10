import { isUseJava } from "@/lib/core-api-server";
import { supabase } from "@/lib/supabase";

const SERVICE = () => (process.env.AI_API_URL ?? "http://127.0.0.1:8000").replace(/\/+$/, "");

/** Passes a question to the assistant service as the signed-in person and streams the answer back. */
export async function POST(request: Request) {
  const { data: { session } } = await (await supabase()).auth.getSession();
  if (!session) return Response.json({ error: "sign_in_required" }, { status: 401 });
  const body = await request.text();
  if (body.length > 4000) return Response.json({ error: "invalid_value" }, { status: 400 });
  const param = new URL(request.url).searchParams.get("useJava");
  const useJava = param === "true" ? true : param === "false" ? false : await isUseJava();
  try {
    const res = await fetch(`${SERVICE()}/ask${useJava ? "?useJava=true" : ""}`, {
      method: "POST", body, cache: "no-store", signal: request.signal,
      headers: { authorization: `Bearer ${session.access_token}`, "content-type": "application/json", "x-use-java": useJava ? "true" : "false" },
    });
    if (!res.ok || !res.body) return Response.json({ error: "unavailable" }, { status: res.status === 401 ? 401 : 503 });
    return new Response(res.body, { headers: { "content-type": "application/x-ndjson", "cache-control": "no-store" } });
  } catch {
    // The rest of the application does not depend on the assistant.
    return Response.json({ error: "unavailable" }, { status: 503 });
  }
}
