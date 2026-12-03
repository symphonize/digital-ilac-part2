// Opens a document file attached to a worker's record, for the registration desk and the supervisor.
import { call } from "@/lib/api";
import { fileResponse } from "@/lib/file-response";
import { supabase } from "@/lib/supabase";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string; kind: string }> }) {
  const { id, kind } = await params;
  const { data: { user } } = await (await supabase()).auth.getUser();
  if (!user) return new Response("Sign in required", { status: 401 });
  return fileResponse(await call<{ content: string; mime: string; file_name: string }>("get_document_file", { person_id: id, kind }));
}
