// Opens a file uploaded with a Board application, for the registration desk and the Assistant Labour Officer.
import { call } from "@/lib/api";
import { fileResponse } from "@/lib/file-response";
import { supabase } from "@/lib/supabase";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string; kind: string }> }) {
  const { id, kind } = await params;
  const { data: { user } } = await (await supabase()).auth.getUser();
  if (!user) return new Response("Sign in required", { status: 401 });
  return fileResponse(await call<{ content: string; mime: string; file_name: string }>("get_bocw_file", { id, kind }));
}
