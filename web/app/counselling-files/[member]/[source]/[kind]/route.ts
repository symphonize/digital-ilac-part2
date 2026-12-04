// Opens a document on file for a dependent, for the registration officer and the counsellor.
import { call } from "@/lib/api";
import { fileResponse } from "@/lib/file-response";
import { supabase } from "@/lib/supabase";

export async function GET(_request: Request, { params }: { params: Promise<{ member: string; source: string; kind: string }> }) {
  const { member, source, kind } = await params;
  const { data: { user } } = await (await supabase()).auth.getUser();
  if (!user) return new Response("Sign in required", { status: 401 });
  return fileResponse(await call<{ content: string; mime: string; file_name: string }>("get_member_file", { member_id: member, source, kind }));
}
