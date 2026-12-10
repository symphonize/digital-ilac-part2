"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { call, type Failure } from "@/lib/api";
import { slugFor } from "@/lib/pages";
import { checkCode } from "./otp";

const WRITES = new Set([
  "register_person", "add_member", "set_document", "verify_person", "decide_duplicate", "reverse_duplicate",
  "add_plan_item", "complete_plan_item", "record_consent", "propose_intake_config", "restore_config",
  "request_correction", "decide_correction", "add_worksite", "resolve_field_conflict", "propose_field_config",
  "submit_service_request", "create_referral", "department_action", "resubmit_referral", "record_manual_route",
  "escalate_referral", "assign_follow_up", "request_closure", "verify_closure", "reopen_referral", "propose_referral_config",
  "attach_document", "read_notifications", "save_baseline", "propose_milestone_config", "propose_report_config", "open_case", "save_case_plan", "save_case_intake", "record_session", "review_case_plan", "request_counselling", "add_counselling_file", "save_plan", "save_action", "review_plan", "link_action", "drop_action", "escalate_action", "reassign_coordinator", "close_plan", "worker_member", "update_member", "note_duplicate", "save_mentor", "propose_closure_config", "desk_appointment", "save_scholarship", "reschedule_milestone", "report_wrong_match", "verify_readiness", "save_requisition", "verify_requisition", "review_requisition", "verify_outcome", "save_assessment", "save_education_plan", "reschedule_appointment", "submit_outcome", "add_case_note",
  "add_case_referral", "update_case_referral", "add_milestone", "record_milestone", "close_case", "add_appointment", "set_appointment",
  "save_source", "publish_source", "withdraw_source", "set_ai", "set_account",
  "add_employer", "add_vacancy", "set_vacancy", "add_event", "register_for_event", "record_offer", "offer_step", "respond_offer",
  "add_batch", "enrol", "set_attendance", "create_trip", "substitute_passenger", "record_arrival", "decide_trip", "record_departure", "record_return", "complete_trip", "cancel_trip", "propose_trip_config",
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
  if (name === "propose_closure_config") args.roles = form.getAll("roles");
  if (name === "save_plan") args.needs = form.getAll("needs");
  if (name === "save_mentor") Object.assign(args, { expertise: form.getAll("expertise"), days: form.getAll("days") });
  if (name === "save_scholarship") Object.assign(args, { documents_needed: form.getAll("documents_needed"), documents_received: form.getAll("documents_received") });
  if (name === "record_departure") args.boarded = form.getAll("boarded");
  if (name === "complete_trip") args.not_returned = form.getAll("not_returned");
  if (name === "record_arrival") args.handed = form.getAll("handed");
  if (name === "add_readiness_check") args.items = [1, 2, 3, 4, 5, 6].map((n) => ({ status: form.get(`status_${n}`) ?? "", observation: form.get(`observation_${n}`) ?? "", action: form.get(`action_${n}`) ?? "", person: form.get(`person_${n}`) ?? "" }));

  if (name === "request_counselling" && process.env.QUICK_SIGNIN_PASSWORD) {
    if (!(await checkCode(String(args.member_id), String(args.otp ?? "")))) return { error: "otp_wrong" };
    delete args.otp;
  }
  const papers: [string, string, string][] = [];
  if (name === "add_member" || name === "update_member") {
    for (const kind of ["aadhaar", "age_proof", "education", "relationship"]) {
      const data = String(args[`file_${kind}`] ?? "");
      if (data) papers.push([kind, data, String(args[`file_${kind}_name`] ?? kind)]);
      delete args[`file_${kind}`]; delete args[`file_${kind}_name`];
    }
  }
  const result = await call<{ id?: string; matches?: number }>(name, args);
  if ("error" in result) return result;
  // A confidential note typed with the session record is saved to the restricted notes.
  if (name === "record_session" && String(args.confidential_note ?? "").trim()) {
    const noted = await call("add_case_note", { case_id: args.case_id, note: args.confidential_note });
    if ("error" in noted) return noted;
  }
  for (const [kind, data, file] of papers) {
    const filed = await call("add_counselling_file", { member_id: (result.data as { id: string }).id, kind, evidence_file: data, evidence_name: file });
    if ("error" in filed) return filed;
  }
  revalidatePath("/", "layout");
  if (name === "register_person") {
    const { id, matches } = result.data;
    redirect(`/${slugFor("S13")}?id=${encodeURIComponent(id!)}&done=${matches ? "review" : "registered"}`);
  }
  if (name === "submit_bocw" || name === "renew_registration") redirect(`/${slugFor("S45")}?id=${encodeURIComponent(result.data.id!)}&done=sent`);
  if (name === "file_grievance") redirect(`/${slugFor("S55")}?id=${encodeURIComponent(result.data.id!)}`);
  if (name === "create_referral") redirect(`/${slugFor("S19")}?id=${encodeURIComponent(result.data.id!)}`);
  if (name === "worker_member") redirect(`/${slugFor("S28")}?view=new&q=${encodeURIComponent((result.data as { ref?: string }).ref!)}`);
  if (name === "open_case") redirect(`/${slugFor("S29")}?id=${encodeURIComponent(result.data.id!)}`);
  return { ok: true };
}
