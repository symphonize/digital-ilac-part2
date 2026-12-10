// S04 users and permissions, S07 assistant controls, S08 recovery evidence. System Administrator only.
import { execSync } from "node:child_process";
import { getLocale } from "next-intl/server";
import { ActionForm } from "@/components/ActionForm";
import { read } from "@/lib/api";
import { resolveCoreApiUrl } from "@/lib/core-api-server";
import { ROLE_LIST } from "@/lib/roles";
import { Figures } from "./figures";
import { SecurityEvents } from "./knowledge";
import type { AdminAccounts, RecoveryStatus, SecurityEvent } from "./types";
import { Chip, Select, words } from "./ui";

export async function Users() {
  const [{ accounts, centres }, { f, v, t, name }, locale] = await Promise.all([read<AdminAccounts>("admin_accounts"), words(), getLocale()]);
  return (
    <>
      <p className="muted">{t("usersHelp")}</p>
      <ul className="stack">
        {accounts.map((a) => (
          <li key={a.id} className="panel account">
            <div className="card-head">
              <h2>{name(a)}</h2>
              <Chip value={a.active ? "active" : "rejected"} label={t(a.active ? "activeLabel" : "inactive")} />
            </div>
            {a.self ? <p className="muted">{v(`role_${a.role}`)} · {t("ownAccountNote")}</p> : (
              <ActionForm action="set_account" key={`${a.role}-${a.centre}-${a.active}-${a.assistant}`}>
                <input type="hidden" name="user_id" value={a.id} />
                <div className="form-grid">
                  <Select name="role" id={`role-${a.id}`} label={t("role")} required defaultValue={a.role} options={ROLE_LIST.map((r) => [r, v(`role_${r}`)])} />
                  <Select name="centre_code" id={`centre-${a.id}`} label={f("centre")} required defaultValue={a.centre} options={centres.map((c) => [c.code, `${locale === "te" ? c.name_te : c.name_en} · ${c.district}`])} />
                </div>
                <div className="checks">
                  <label><input type="checkbox" name="active" value="true" defaultChecked={a.active} /> {t("accountActive")}</label>
                  <label><input type="checkbox" name="assistant" value="true" defaultChecked={a.assistant} /> {t("assistantAccess")}</label>
                </div>
                <button className="btn">{t("saveAccess")}</button>
              </ActionForm>
            )}
          </li>
        ))}
      </ul>
    </>
  );
}

/** Whether a service answers its health check, and what it reports. */
async function health(url: string): Promise<{ up: boolean; model?: string | null }> {
  try {
    const res = await fetch(url, { cache: "no-store", signal: AbortSignal.timeout(4000) });
    return res.ok ? { up: true, ...(await res.json()) } : { up: false };
  } catch {
    return { up: false };
  }
}
const assistantHealth = () => health(`${(process.env.AI_API_URL ?? "http://127.0.0.1:8000").replace(/\/+$/, "")}/health`);

export async function AiControls() {
  const [status, events, service, { v, t }] = await Promise.all([
    read<{ enabled: boolean; tools: string[] }>("assistant_status"), read<SecurityEvent[]>("list_security_events"), assistantHealth(), words()]);
  return (
    <>
      <Figures items={[[t("assistantSwitch"), t(status.enabled ? "on" : "off")], [t("assistantService"), t(service.up ? "running" : "notReachable")], [t("answerMethod"), t(service.model ? "composed" : "quoted")]]} />
      <ActionForm action="set_ai" className="panel" key={`${status.enabled}-${status.tools.join()}`}>
        <div className="card-head"><h2>{t("assistantControls")}</h2></div>
        <div className="checks column">
          <label><input type="checkbox" name="enabled" value="true" defaultChecked={status.enabled} /> {t("assistantOn")}</label>
        </div>
        <fieldset className="checks column">
          <legend>{t("approvedTools")}</legend>
          {["search_sources", "draft_request"].map((k) => <label key={k}><input type="checkbox" name="tools" value={k} defaultChecked={status.tools.includes(k)} /> {v(`tool_${k}`)}</label>)}
        </fieldset>
        <p className="muted">{t("noChangeTool")}</p>
        <button className="btn btn-main">{t("saveRules")}</button>
      </ActionForm>
      <h2>{t("securityEvents")}</h2>
      <SecurityEvents events={events} />
    </>
  );
}

function build() {
  if (process.env.VERCEL_GIT_COMMIT_SHA) return process.env.VERCEL_GIT_COMMIT_SHA.slice(0, 7);
  try { return execSync("git describe --always --dirty", { encoding: "utf8" }).trim(); } catch { return "—"; }
}

export async function Recovery() {
  const [status, core, service, { f, t, time }] = await Promise.all([read<RecoveryStatus>("recovery_status"), health(await resolveCoreApiUrl("/health")), assistantHealth(), words()]);
  const latest = status.runs[0];
  const rows = (name: string) => latest?.tables.find((x) => x.table === name);
  return (
    <>
      <Figures items={[[t("buildVersion"), build()], [t("coreService"), t(core.up ? "running" : "notReachable")], [t("database"), t("running")], [t("assistantService"), t(service.up ? "running" : "notReachable")]]} />
      <h2>{t("restoreEvidence")}</h2>
      {status.runs.length === 0 ? <p className="panel">{t("noRecovery")}</p> : (
        <ul className="panel rows">
          {status.runs.map((r) => (
            <li key={r.id}>
              <span>{time(r.at)}</span><span>{t("build")} {r.build} · {r.source}</span><span>{t("tablesRestored", { n: r.tables.filter((x) => x.match).length, total: r.tables.length })}</span>
              <Chip value={r.ok ? "verified" : "rejected"} label={t(r.ok ? "reconciled" : "notReconciledRestore")} />
            </li>
          ))}
        </ul>
      )}
      <h2>{t("reconciliation")}</h2>
      <p className="muted">{t("asOf", { time: time(status.as_of) })}</p>
      <div className="table-wrap">
        <table>
          <thead><tr><th>{t("tableName")}</th><th>{t("rowsNow")}</th><th>{t("rowsExported")}</th><th>{t("rowsRestored")}</th><th>{f("status")}</th></tr></thead>
          <tbody>{status.counts.map((c) => {
            const r = rows(c.table);
            return <tr key={c.table}><td className="mono">{c.table}</td><td>{c.rows}</td><td>{r?.rows ?? "—"}</td><td>{r?.restored ?? "—"}</td><td>{r ? <Chip value={r.match ? "verified" : "rejected"} label={t(r.match ? "matches" : "differs")} /> : "—"}</td></tr>;
          })}</tbody>
        </table>
      </div>
    </>
  );
}
