import assert from "node:assert/strict";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { resolveSupabaseConfig } from "../lib/ha-target";

test("resolveSupabaseConfig defaults to primary when HA_STATE_FILE is unset", () => {
  const cfg = resolveSupabaseConfig({
    SUPABASE_URL: "https://primaryref.supabase.co",
    SUPABASE_ANON_KEY: "pk_primary",
    STANDBY_SUPABASE_URL: "https://standbyref.supabase.co",
    STANDBY_SUPABASE_ANON_KEY: "pk_standby",
  });
  assert.ok(cfg);
  assert.equal(cfg.target, "primary");
  assert.equal(cfg.projectRef, "primaryref");
  assert.equal(cfg.url, "https://primaryref.supabase.co");
  assert.equal(cfg.standbyConfigured, true);
});

test("resolveSupabaseConfig switches to standby on failover and back to primary on failback", () => {
  const dir = mkdtempSync(join(tmpdir(), "ilac-ha-"));
  const statePath = join(dir, "ha_state.json");
  try {
    writeFileSync(statePath, JSON.stringify({ active: "standby", simulatePrimaryDown: true, reason: "Outage" }));
    const env = {
      SUPABASE_URL: "https://primaryref.supabase.co",
      SUPABASE_ANON_KEY: "pk_primary",
      STANDBY_SUPABASE_URL: "https://standbyref.supabase.co",
      STANDBY_SUPABASE_ANON_KEY: "pk_standby",
      HA_STATE_FILE: statePath,
    };
    const failoverCfg = resolveSupabaseConfig(env);
    assert.ok(failoverCfg);
    assert.equal(failoverCfg.target, "standby");
    assert.equal(failoverCfg.projectRef, "standbyref");
    assert.equal(failoverCfg.key, "pk_standby");
    assert.equal(failoverCfg.simulatePrimaryDown, true);

    writeFileSync(statePath, JSON.stringify({ active: "primary", simulatePrimaryDown: false, reason: "Restored" }));
    const failbackCfg = resolveSupabaseConfig(env);
    assert.ok(failbackCfg);
    assert.equal(failbackCfg.target, "primary");
    assert.equal(failbackCfg.projectRef, "primaryref");
    assert.equal(failbackCfg.key, "pk_primary");
    assert.equal(failbackCfg.simulatePrimaryDown, false);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("resolveSupabaseConfig safely falls back to primary when STANDBY_SUPABASE_ANON_KEY is blank", () => {
  const dir = mkdtempSync(join(tmpdir(), "ilac-ha-"));
  const statePath = join(dir, "ha_state.json");
  try {
    writeFileSync(statePath, JSON.stringify({ active: "standby", simulatePrimaryDown: true }));
    const cfg = resolveSupabaseConfig({
      SUPABASE_URL: "https://primaryref.supabase.co",
      SUPABASE_ANON_KEY: "pk_primary",
      STANDBY_SUPABASE_URL: "https://standbyref.supabase.co",
      STANDBY_SUPABASE_ANON_KEY: "",
      HA_STATE_FILE: statePath,
    });
    assert.ok(cfg);
    assert.equal(cfg.target, "primary");
    assert.equal(cfg.standbyConfigured, false);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

