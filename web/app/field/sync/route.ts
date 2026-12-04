// A stable address the device queue sends to, so saved pages keep working after an update.
import { call } from "@/lib/api";
import { requireUser } from "@/lib/session";
import { supabase } from "@/lib/supabase";

export async function POST(request: Request) {
  // Only this application's own pages may post here.
  const origin = request.headers.get("origin");
  if (!origin || new URL(origin).host !== request.headers.get("host")) return Response.json({ error: "not_permitted" }, { status: 403 });
  const { data: { user } } = await (await supabase()).auth.getUser();
  if (!user) return Response.json({ error: "sign_in_required" }, { status: 401 });
  const body = await request.json().catch(() => null);
  if (!body?.record || typeof body.record !== "object") return Response.json({ error: "invalid_value" }, { status: 400 });
  // A queue is sent only by the account that captured it.
  if (body.owner !== (await requireUser()).role) return Response.json({ error: "sign_in_required" }, { status: 401 });
  const result = await call<{ ref: string; status: string; person_id?: string }>(body.record.type === "outreach" ? "submit_outreach" : body.record.type === "readiness" ? "add_readiness_check" : "submit_field_record", body.record);
  return "error" in result ? Response.json(result, { status: 422 }) : Response.json(result.data);
}
