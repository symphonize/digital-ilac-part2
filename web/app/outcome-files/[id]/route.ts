// Opens the proof of a counselling outcome, for the counsellor and the Centre supervisor.
import { call } from "@/lib/api";
import { fileResponse } from "@/lib/file-response";
import { supabase } from "@/lib/supabase";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { data: { user } } = await (await supabase()).auth.getUser();
  if (!user) return new Response("Sign in required", { status: 401 });
  return fileResponse(await call<{ content: string; mime: string; file_name: string }>("get_outcome_file", { referral_id: id }));
}
