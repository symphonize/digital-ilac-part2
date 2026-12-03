// S05 the System Administrator changes the rules and restores versions; a saved change applies at once.
import { ActionForm } from "@/components/ActionForm";
import { read } from "@/lib/api";
import type { ConfigVersion } from "./types";
import { Chip, Field, words } from "./ui";

const RULES = {
  intake: { action: "propose_intake_config", fields: ["gender", "mobile", "dob", "address", "occupation"] },
  field: { action: "propose_field_config", fields: ["activity", "workers_present", "notes"] },
  referral: { action: "propose_referral_config", fields: [] },
  trip: { action: "propose_trip_config", fields: ["approval_required", "escort_required"] },
  milestone: { action: "propose_milestone_config", fields: [] },
  report: { action: "propose_report_config", fields: [] },
  readiness: { action: "propose_readiness_config", fields: [] },
} as const;
const KEYS = Object.keys(RULES) as (keyof typeof RULES)[];
const METRICS = ["cases_with_plan", "referrals_admitted", "milestones_achieved", "welfare_closed"];
const FILTERS = ["period", "centre"];

/** What a version of the rules requires, in words. */
export async function RuleText({ c }: { c: ConfigVersion }) {
  const { f, v, t } = await words();
  const { value } = c;
  if (c.key === "readiness") return t(value.enabled ? "readinessOn" : "readinessOff");
  if (c.key === "referral") return t("clockDays", { n: value.sla_days ?? 0 });
  if (c.key === "trip") return <>{t(value.approval_required ? "tripApprovalOn" : "tripApprovalOff")}<br />{t(value.escort_required ? "tripEscortOn" : "tripEscortOff")}</>;
  if (c.key === "milestone") return <>{value.steps?.map((s, i) => `${i + 1}. ${s}`).join(" · ")}<br />{t("everyDays", { n: value.every_days ?? 0 })}</>;
  if (c.key === "report") return <>{t("measures")}: {value.metrics?.map((m) => v(`metric_${m}`)).join(", ")}<br />{t("permittedFilters")}: {value.filters?.map((x) => v(`filter_${x}`)).join(", ") || "—"}</>;
  return <>{value.duplicate_threshold != null && <>{t("threshold")}: {value.duplicate_threshold}<br /></>}{t("requiredFields")}: {value.required.map(f).join(", ") || "—"}{!!value.extra?.length && <><br />{t("extraFields")}: {value.extra.map((e) => e.label_en).join(", ")}</>}</>;
}

async function Versions({ versions }: { versions: ConfigVersion[] }) {
  const { f, v, t, time } = await words();
    return (
    <>
      <h2>{t("versions")}</h2>
      <div className="table-wrap">
        <table>
          <thead><tr><th>{t("rules")}</th><th>{t("version")}</th><th>{t("settings")}</th><th>{f("status")}</th><th>{t("changedBy")}</th><th /></tr></thead>
          <tbody>
            {versions.map((c) => (
              <tr key={c.id}>
                <td>{v(`rules_${c.key}`)}</td><td>{c.version}</td>
                <td><RuleText c={c} /></td>
                <td><Chip value={c.status} label={v(`config_${c.status}`)} /></td>
                <td>{c.created_by_name ?? "—"}<br /><span className="muted">{time(c.decided_at ?? c.created_at)}</span></td>
                  <td>
                    {c.status === "retired" && (
                      <ActionForm action="restore_config" className="inline">
                        <input type="hidden" name="config_id" value={c.id} />
                        <button className="btn btn-small">{t("restoreVersion")}</button>
                      </ActionForm>
                    )}
                  </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

export async function Configuration() {
  const [versions, { f, v, t }] = await Promise.all([read<ConfigVersion[]>("list_config"), words()]);
  return (
    <>
      <p className="muted">{t("directRule")}</p>
      {KEYS.map((key) => {
        const active = versions.find((c) => c.key === key && c.status === "active")!;
        return (
          <ActionForm key={key} action={RULES[key].action} className="panel">
            <h2>{v(`rules_${key}`)}</h2>
            {key === "intake" && (
              <>
                <div className="form-grid">
                  <Field name="duplicate_threshold" label={t("threshold")} type="number" required min={30} max={100} defaultValue={active.value.duplicate_threshold} />
                </div>
                <p className="muted">{t("thresholdHint")}</p>
              </>
            )}
            {key === "milestone" ? (
              <>
                <div className="form-grid">
                  <div className="field wide">
                    <label htmlFor="steps">{t("milestoneSteps")}</label>
                    <textarea id="steps" name="steps" required rows={5} className="input" defaultValue={active.value.steps?.join("\n")} />
                  </div>
                  <Field name="every_days" label={t("daysBetween")} type="number" required min={1} max={365} defaultValue={active.value.every_days} />
                </div>
                <p className="muted">{t("milestoneRuleHelp")}</p>
              </>
            ) : key === "report" ? (
              <>
                <fieldset className="checks column">
                  <legend>{t("measures")}</legend>
                  {METRICS.map((m) => <label key={m}><input type="checkbox" name="metrics" value={m} defaultChecked={active.value.metrics?.includes(m)} /> {v(`metric_${m}`)}</label>)}
                </fieldset>
                <fieldset className="checks">
                  <legend>{t("permittedFilters")}</legend>
                  {FILTERS.map((x) => <label key={x}><input type="checkbox" name="filters" value={x} defaultChecked={active.value.filters?.includes(x)} /> {v(`filter_${x}`)}</label>)}
                </fieldset>
              </>
            ) : key === "trip" ? (
              <>
                <fieldset className="checks column">
                  <legend>{t("settings")}</legend>
                  {RULES.trip.fields.map((k) => <label key={k}><input type="checkbox" name={k} value="true" defaultChecked={!!active.value[k]} /> {t(k === "approval_required" ? "tripApprovalOn" : "tripEscortOn")}</label>)}
                </fieldset>
                <p className="muted">{t("tripRuleHelp")}</p>
              </>
            ) : key === "referral" ? (
              <>
                <div className="form-grid">
                  <Field name="sla_days" label={t("slaDays")} type="number" required min={1} max={90} defaultValue={active.value.sla_days} />
                </div>
                <p className="muted">{t("clockRuleHelp")}</p>
              </>
            ) : key === "readiness" ? (
              <>
                <fieldset className="checks column">
                  <legend>{t("settings")}</legend>
                  <label><input type="checkbox" name="enabled" value="true" defaultChecked={!!active.value.enabled} /> {t("readinessOn")}</label>
                </fieldset>
                <p className="muted">{t("readinessHelp")}</p>
              </>
            ) : (
              <>
                <fieldset className="checks">
                  <legend>{t("requiredFields")}</legend>
                  {RULES[key].fields.map((k: string) => <label key={k}><input type="checkbox" name="required" value={k} defaultChecked={active.value.required.includes(k)} /> {f(k)}</label>)}
                </fieldset>
                {key === "intake" && (
                  <div className="field wide">
                    <label htmlFor="extra">{t("extraFields")}</label>
                    <textarea id="extra" name="extra" rows={4} className="input" maxLength={900}
                      defaultValue={active.value.extra?.map((e) => `${e.label_en} | ${e.label_te}${e.required ? " *" : ""}`).join("\n") ?? ""} />
                    <p className="muted">{t("extraFieldsHelp")}</p>
                  </div>
                )}
              </>
            )}
            <button className="btn btn-main">{t("saveRules")}</button>
          </ActionForm>
        );
      })}
      <Versions versions={versions} />
    </>
  );
}
