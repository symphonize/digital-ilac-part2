"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { call, type Failure } from "@/lib/api";
import { slugFor } from "@/lib/pages";

const WRITES = new Set([
  "register_person", "add_member", "set_document", "verify_person", "decide_duplicate", "reverse_duplicate",
  "add_plan_item", "complete_plan_item", "record_consent", "propose_intake_config", "restore_config",
  "request_correction", "decide_correction", "add_worksite", "resolve_field_conflict", "propose_field_config",
  "submit_service_request", "create_referral", "department_action", "resubmit_referral", "record_manual_route",
  "escalate_referral", "assign_follow_up", "request_closure", "verify_closure", "reopen_referral", "propose_referral_config",
  "attach_document", "read_notifications", "save_baseline", "propose_milestone_config", "propose_report_config", "open_case", "save_case_plan", "add_case_note",
  "add_case_referral", "update_case_referral", "add_milestone", "record_milestone", "close_case", "add_appointment", "set_appointment",
  "save_source", "publish_source", "withdraw_source", "set_ai", "set_account",
  "add_employer", "add_vacancy", "set_vacancy", "add_event", "register_for_event", "record_offer", "offer_step", "respond_offer",
  "add_batch", "enrol", "set_attendance", "create_trip", "decide_trip", "record_departure", "record_return", "complete_trip", "cancel_trip", "propose_trip_config",
  "propose_readiness_config", "add_readiness_check", "submit_bocw", "renew_registration", "decide_bocw", "remove_bocw", "edit_bocw_worker", "seed_aadhaar", "add_jurisdiction", "remove_jurisdiction", "file_grievance", "act_grievance",
]);

/** One entry point for every form. The database decides whether the change is allowed. */
export async function submit(form: FormData): Promise<Failure | { ok: true }> {
  const name = String(form.get("_action"));
  if (!WRITES.has(name)) return { error: "not_permitted" };
  const args: Record<string, unknown> = {};
  for (const [key, value] of form) if (!key.startsWith("_") && !key.startsWith("$") && typeof value === "string") args[key] = value;
  if (name === "propose_intake_config" || name === "propose_field_config") args.required = form.getAll("required");

  if (name === "propose_report_config") Object.assign(args, { metrics: form.getAll("metrics"), filters: form.getAll("filters") });
  if (name === "save_source") args.audience = form.getAll("audience");
  if (name === "set_ai") args.tools = form.getAll("tools");
  if (name === "create_trip") args.passengers = form.getAll("passengers");
  if (name === "record_departure") args.boarded = form.getAll("boarded");
  if (name === "complete_trip") args.not_returned = form.getAll("not_returned");
  if (name === "add_readiness_check") args.items = [1, 2, 3, 4, 5, 6].map((n) => ({ status: form.get(`status_${n}`) ?? "", observation: form.get(`observation_${n}`) ?? "", action: form.get(`action_${n}`) ?? "", person: form.get(`person_${n}`) ?? "" }));

  const result = await call<{ id?: string; matches?: number }>(name, args);
  if ("error" in result) return result;
  revalidatePath("/", "layout");
  if (name === "register_person") {
    const { id, matches } = result.data;
    redirect(`/${slugFor("S13")}?id=${encodeURIComponent(id!)}&done=${matches ? "review" : "registered"}`);
  }
  if (name === "submit_bocw" || name === "renew_registration") redirect(`/${slugFor("S45")}?id=${encodeURIComponent(result.data.id!)}&done=sent`);
  if (name === "file_grievance") redirect(`/${slugFor("S55")}?id=${encodeURIComponent(result.data.id!)}`);
  if (name === "create_referral") redirect(`/${slugFor("S19")}?id=${encodeURIComponent(result.data.id!)}`);
  if (name === "open_case") redirect(`/${slugFor("S29")}?id=${encodeURIComponent(result.data.id!)}`);
  return { ok: true };
}
