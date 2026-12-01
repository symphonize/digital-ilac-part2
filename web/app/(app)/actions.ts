"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { call, type Failure } from "@/lib/api";
import { slugFor } from "@/lib/pages";

const WRITES = new Set([
  "register_person", "add_member", "set_document", "verify_person", "decide_duplicate", "reverse_duplicate",
  "add_plan_item", "complete_plan_item", "record_consent", "propose_intake_config", "decide_config",
  "request_correction", "decide_correction", "add_worksite", "resolve_field_conflict", "propose_field_config",
]);

/** One entry point for every form. The database decides whether the change is allowed. */
export async function submit(form: FormData): Promise<Failure | { ok: true }> {
  const name = String(form.get("_action"));
  if (!WRITES.has(name)) return { error: "not_permitted" };
  const args: Record<string, unknown> = {};
  for (const [key, value] of form) if (!key.startsWith("_") && !key.startsWith("$") && typeof value === "string") args[key] = value;
  if (name === "propose_intake_config" || name === "propose_field_config") args.required = form.getAll("required");

  const result = await call<{ id?: string; matches?: number }>(name, args);
  if ("error" in result) return result;
  revalidatePath("/", "layout");
  if (name === "register_person") {
    const { id, matches } = result.data;
    redirect(`/${slugFor("S13")}?id=${encodeURIComponent(id!)}&done=${matches ? "review" : "registered"}`);
  }
  return { ok: true };
}
