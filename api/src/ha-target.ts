import { readFileSync } from "node:fs";

export type HaTarget = "primary" | "standby";

export type HaStateFile = {
  active?: string;
  simulatePrimaryDown?: boolean;
  switchedAt?: string | null;
  reason?: string;
};

export type ResolvedSupabaseConfig = {
  target: HaTarget;
  url: string;
  key: string;
  projectRef: string;
  primaryRef: string;
  standbyRef: string | null;
  standbyConfigured: boolean;
  simulatePrimaryDown: boolean;
  switchedAt: string | null;
  reason: string;
};

function refFromUrl(url: string | undefined): string | null {
  if (!url) return null;
  try {
    return new URL(url).hostname.split(".")[0] || null;
  } catch {
    return null;
  }
}

function readHaState(filePath: string | undefined): HaStateFile | null {
  if (!filePath?.trim()) return null;
  try {
    const raw = readFileSync(filePath.trim(), "utf-8").replace(/^\uFEFF/, "");
    return JSON.parse(raw) as HaStateFile;
  } catch {
    return null;
  }
}

/** Resolves Primary vs Standby Supabase URL/key using optional local HA_STATE_FILE. */
export function resolveSupabaseConfig(
  env: Record<string, string | undefined> = process.env,
): ResolvedSupabaseConfig | null {
  const primaryUrl = env.SUPABASE_URL?.trim();
  const primaryKey = env.SUPABASE_ANON_KEY?.trim();
  if (!primaryUrl || !primaryKey) return null;

  const standbyUrl = env.STANDBY_SUPABASE_URL?.trim() || "";
  const standbyKey = env.STANDBY_SUPABASE_ANON_KEY?.trim() || "";
  const standbyConfigured = !!(standbyUrl && standbyKey);
  const primaryRef = refFromUrl(primaryUrl) ?? "primary";
  const standbyRef = refFromUrl(standbyUrl);

  const state = readHaState(env.HA_STATE_FILE);
  const simulatePrimaryDown = !!state?.simulatePrimaryDown;
  const wantsStandby = state?.active === "standby" || simulatePrimaryDown;

  if (wantsStandby && standbyConfigured) {
    return {
      target: "standby",
      url: standbyUrl,
      key: standbyKey,
      projectRef: standbyRef ?? "standby",
      primaryRef,
      standbyRef,
      standbyConfigured,
      simulatePrimaryDown,
      switchedAt: state?.switchedAt ?? null,
      reason: state?.reason ?? "Standby active (HA failover)",
    };
  }

  return {
    target: "primary",
    url: primaryUrl,
    key: primaryKey,
    projectRef: primaryRef,
    primaryRef,
    standbyRef,
    standbyConfigured,
    simulatePrimaryDown: false,
    switchedAt: state?.switchedAt ?? null,
    reason: state?.reason ?? "Normal operation (Primary active)",
  };
}

