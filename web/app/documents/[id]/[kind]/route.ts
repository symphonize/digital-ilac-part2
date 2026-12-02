// Opens a document file attached to a worker's record, for the registration desk and the supervisor.
import { call } from "@/lib/api";
import { supabase } from "@/lib/supabase";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string; kind: string }> }) {
  const { id, kind } = await params;
  const { data: { user } } = await (await supabase()).auth.getUser();
  if (!user) return new Response("Sign in required", { status: 401 });
  const result = await call<{ content: string; mime: string; file_name: string }>("get_document_file", { person_id: id, kind });
  if ("error" in result) return new Response(result.error, { status: result.error === "not_found" ? 404 : 403 });
  const [, , base64] = /^data:([^;]+);base64,(.*)$/s.exec(result.data.content) ?? [];
  if (!base64) return new Response("Invalid file", { status: 422 });
  return new Response(Buffer.from(base64, "base64"), {
    headers: {
      "Content-Type": result.data.mime,
      "Content-Disposition": `inline; filename="${result.data.file_name.replace(/[^\w.-]/g, "_")}"`,
      // A picture or a document, never a page that can run anything.
      "Content-Security-Policy": "sandbox; default-src 'none'; img-src data:; style-src 'unsafe-inline'",
      "Cache-Control": "private, no-store",
    },
  });
}
