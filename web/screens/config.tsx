// S05 the System Administrator changes the rules and restores versions; a saved change applies at once.
import { ActionForm } from "@/components/ActionForm";
import { type Mentor } from "@/components/MentorPick";
import { Reveal } from "@/components/Reveal";
import { read } from "@/lib/api";
import type { ConfigVersion } from "./types";
import { Chip, Field, Select, words } from "./ui";

const RULES = {
  intake: { action: "propose_intake_config", fields: ["gender", "mobile", "dob", "address", "occupation"] },
  field: { action: "propose_field_config", fields: ["activity", "workers_present", "notes"] },
  referral: { action: "propose_referral_config", fields: [] },
  trip: { action: "propose_trip_config", fields: ["approval_required", "escort_required"] },
  milestone: { action: "propose_milestone_config", fields: [] },
  report: { action: "propose_report_config", fields: [] },
  readiness: { action: "propose_readiness_config", fields: [] },
  closure: { action: "propose_closure_config", fields: [] },
} as const;
const KEYS = Object.keys(RULES) as (keyof typeof RULES)[];
const METRICS = ["dependents_counselled", "appointments_completed", "interest_assessed", "iecp_prepared", "iecp_active", "plans_completed", "followups_pending", "continuation_verified", "cases_with_plan", "referrals_admitted", "admissions_verified", "vocational_verified", "scholarships_received", "milestones_achieved", "welfare_closed"];
const FILTERS = ["period", "centre"];

/** What a version of the rules requires, in words. */
export async function RuleText({ c }: { c: ConfigVersion }) {
  const { f, v, t } = await words();
  const { value } = c;
  if (c.key === "closure") return <>{t("closureBy")}: {value.roles?.map((x) => v(`role_${x}`)).join(", ")}</>;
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
            ) : key === "closure" ? (
              <fieldset className="checks column">
                <legend>{t("closureBy")}</legend>
                {["counsellor", "supervisor"].map((r) => <label key={r}><input type="checkbox" name="roles" value={r} defaultChecked={active.value.roles?.includes(r)} /> {v(`role_${r}`)}</label>)}
              </fieldset>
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

const EXPERTISE = ["continuation", "vocational_technical", "higher", "residential", "competitive_digital", "scholarship"];

/** The Administrator's list of approved counsellors and mentors. */
export async function Mentors() {
  const [mentors, { f, v, t }] = await Promise.all([read<Mentor[]>("list_mentors"), words()]);
  const name = (k: string) => (k === "scholarship" ? v("edkind_scholarship") : v(`pathway_${k}`));
  const form = (m?: Mentor) => (
    <ActionForm action="save_mentor" className="panel" key={m ? `${m.name}-${m.approved}-${m.days.join()}` : "new"} reset={!m}>
      <div className="form-grid">
        <Field name="name" id={`mn-${m?.name ?? "new"}`} label={f("name")} required minLength={2} maxLength={120} defaultValue={m?.name ?? ""} readOnly={!!m} />
        <Select name="kind" id={`mk-${m?.name ?? "new"}`} label={t("type")} required defaultValue={m?.kind ?? "mentor"} options={["counsellor", "mentor"].map((k) => [k, v(`mentor_${k}`)])} />
        <Field name="hours" id={`mh-${m?.name ?? "new"}`} label={t("hours")} maxLength={60} defaultValue={m?.hours ?? "10:00 to 17:00"} />
      </div>
      <fieldset className="checks"><legend>{t("expertise")}</legend>{EXPERTISE.map((k) => <label key={k}><input type="checkbox" name="expertise" value={k} defaultChecked={m?.expertise.includes(k)} /> {name(k)}</label>)}</fieldset>
      <fieldset className="checks"><legend>{t("workingDays")}</legend>{[1, 2, 3, 4, 5, 6, 7].map((n) => <label key={n}><input type="checkbox" name="days" value={n} defaultChecked={m ? m.days.includes(n) : n < 7} /> {t(`day${n}`)}</label>)}</fieldset>
      <div className="checks"><label><input type="checkbox" name="approved" value="true" defaultChecked={m?.approved ?? true} /> {t("approved")}</label></div>
      <button className="btn btn-main">{t("saveMentor")}</button>
    </ActionForm>
  );
  return (
    <>
      <h2>{t("mentorsTitle")}</h2>
      <ul className="stack">{mentors.map((m) => <li key={m.name} className="panel"><div className="card-head"><h3>{m.name} <span className="muted">{v(`mentor_${m.kind}`)}</span></h3><Chip value={m.approved ? "verified" : "rejected"} label={t(m.approved ? "approved" : "notApproved")} /></div><p className="muted">{m.expertise.map(name).join(", ")} · {m.days.map((d) => t(`day${d}`)).join(" ")} · {m.hours}</p><Reveal label={t("editDetails")}>{form(m)}</Reveal></li>)}</ul>
      <Reveal label={t("addMentor")} main>{form()}</Reveal>
    </>
  );
}
