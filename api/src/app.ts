import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import express from "express";

/** A database client that acts as the caller, so row-level security applies to every query. */
export type ClientFor = (token: string) => SupabaseClient;

export const supabaseFor: ClientFor = (token) => {
  const { SUPABASE_URL: url, SUPABASE_ANON_KEY: key } = process.env;
  if (!url || !key) throw new Error("SUPABASE_URL and SUPABASE_ANON_KEY are required");
  return createClient(url, key, { auth: { persistSession: false }, global: { headers: { Authorization: `Bearer ${token}` } } });
};

/** The database functions a signed-in user may call. Each one checks role, centre and input itself. */
export const FUNCTIONS = new Set([
  "register_person", "add_member", "set_document", "verify_person", "decide_duplicate", "reverse_duplicate",
  "add_plan_item", "complete_plan_item", "record_consent", "propose_intake_config", "restore_config",
  "list_persons", "get_person", "list_duplicates", "list_config",
  "request_correction", "decide_correction", "list_corrections", "add_worksite", "list_worksites",
  "submit_field_record", "resolve_field_conflict", "list_field_records", "propose_field_config",
  "submit_service_request", "create_referral", "department_action", "resubmit_referral", "record_manual_route",
  "escalate_referral", "assign_follow_up", "request_closure", "verify_closure", "reopen_referral", "propose_referral_config",
  "list_referrals", "get_referral", "list_requests", "list_plan", "list_activity", "list_accounts",
  "add_employer", "add_vacancy", "set_vacancy", "add_event", "register_for_event", "record_offer", "offer_step", "respond_offer",
  "add_batch", "enrol", "set_attendance", "create_trip", "decide_trip", "record_departure", "record_return", "complete_trip", "cancel_trip", "propose_trip_config",
  "set_bocw", "renew_bocw", "save_baseline", "get_household",
  "propose_milestone_config", "propose_report_config", "list_dependents", "open_case", "save_case_plan", "add_case_note", "add_case_referral",
  "update_case_referral", "add_milestone", "record_milestone", "close_case", "add_appointment", "set_appointment", "list_cases", "my_appointments",
  "mis_report", "governed_query",
  "assistant_status", "assistant_search", "assistant_check", "assistant_action", "assistant_flag", "open_citation",
  "save_source", "publish_source", "withdraw_source", "list_sources", "set_ai", "admin_accounts", "set_account", "list_security_events",
  "recovery_status", "probe_targets", "record_denial",
  "list_follow_ups", "list_notifications", "read_notifications", "attach_document", "list_document_files", "get_document_file", "record_payment", "list_payments", "list_candidates", "list_employers", "list_vacancies", "list_events", "list_offers", "list_batches", "list_trips",
]);

/** Database error codes as HTTP answers. Anything else is a server error and stays in the log. */
function failure(error: { code?: string; message: string }): [number, { error: string; fields?: string[] }] | null {
  const code = error.code ?? "";
  if (code === "42501") return [403, { error: "not_permitted" }];
  if (code === "P0002") return [404, { error: "not_found" }];
  if (code === "P0001") {
    const [name, fields] = error.message.split(":");
    return [422, { error: name, fields: fields?.split(",") }];
  }
  if (code === "23505") return [409, { error: "conflict" }];
  if (code.startsWith("22") || code.startsWith("23")) return [400, { error: "invalid_value" }];
  return null;
}

export function createApp(clientFor: ClientFor = supabaseFor) {
  const app = express();
  app.disable("x-powered-by");
  app.use(express.json({ limit: "4mb" }));

  app.get("/health", (_req, res) => { res.json({ ok: true }); });

  app.get("/me", async (req, res) => {
    const token = req.headers.authorization?.match(/^Bearer (\S+)$/)?.[1];
    if (!token) { res.status(401).json({ error: "sign_in_required" }); return; }
    const db = clientFor(token);
    // Checks the signature and expiry with the project's public key, without a call per request.
    const { data: verified, error: authError } = await db.auth.getClaims(token);
    const id = verified?.claims.sub;
    if (authError || !id) { res.status(401).json({ error: "sign_in_required" }); return; }
    const { data, error } = await db.from("profiles")
      .select("role, name_en, name_te, active, centre:centres(name_en, name_te)")
      .eq("id", id).maybeSingle();
    if (error) throw error;
    if (!data?.active) { res.status(403).json({ error: "no_access" }); return; }
    const centre = data.centre as unknown as { name_en: string; name_te: string } | null;
    res.set("Cache-Control", "no-store").json({
      role: data.role, nameEn: data.name_en, nameTe: data.name_te,
      centre: centre && { nameEn: centre.name_en, nameTe: centre.name_te },
    });
  });

  app.post("/rpc/:name", async (req, res) => {
    const token = req.headers.authorization?.match(/^Bearer (\S+)$/)?.[1];
    if (!token) { res.status(401).json({ error: "sign_in_required" }); return; }
    const { name } = req.params;
    if (!FUNCTIONS.has(name)) { res.status(404).json({ error: "not_found" }); return; }
    const args: unknown = req.body ?? {};
    if (typeof args !== "object" || args === null || Array.isArray(args)) { res.status(400).json({ error: "invalid_value" }); return; }
    const { data, error } = await clientFor(token).rpc(name, { p: args });
    if (error) {
      // PostgREST rejects a bad or expired token before the function runs.
      if (error.code?.startsWith("PGRST3")) { res.status(401).json({ error: "sign_in_required" }); return; }
      const answer = failure(error);
      if (!answer) throw error;
      res.status(answer[0]).json(answer[1]);
      return;
    }
    res.set("Cache-Control", "no-store").json({ data });
  });

  // Express 5 forwards rejected promises here. Details stay in the log, not in the response.
  app.use((err: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
    console.error(err);
    res.status(500).json({ error: "server_error" });
  });
  return app;
}
