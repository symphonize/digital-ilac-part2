import { resolveSupabaseConfig } from "@/lib/ha-target";

/** Returns safe, non-secret status of which Supabase database target (Primary or Standby) is active. */
export async function GET() {
  const cfg = resolveSupabaseConfig();
  if (!cfg) {
    return Response.json({ configured: false }, { status: 503, headers: { "cache-control": "no-store" } });
  }
  return Response.json(
    {
      target: cfg.target,
      projectRef: cfg.projectRef,
      primaryRef: cfg.primaryRef,
      standbyRef: cfg.standbyRef,
      standbyConfigured: cfg.standbyConfigured,
      simulatePrimaryDown: cfg.simulatePrimaryDown,
      switchedAt: cfg.switchedAt,
      reason: cfg.reason,
    },
    { headers: { "cache-control": "no-store" } },
  );
}

