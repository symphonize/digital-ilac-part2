// S05 the maker drafts intake and field capture rules; S35 a different officer approves them.
import { ActionForm } from "@/components/ActionForm";
import { read } from "@/lib/api";
import type { ConfigVersion } from "./types";
import { Chip, Field, words } from "./ui";

const RULES = {
  intake: { action: "propose_intake_config", fields: ["gender", "mobile", "dob", "address", "occupation"] },
  field: { action: "propose_field_config", fields: ["activity", "worker_ref", "workers_present", "notes"] },
} as const;
const KEYS = Object.keys(RULES) as (keyof typeof RULES)[];

async function Versions({ versions }: { versions: ConfigVersion[] }) {
  const { f, v, t, time } = await words();
  return (
    <>
      <h2>{t("versions")}</h2>
      <div className="table-wrap">
        <table>
          <thead><tr><th>{t("rules")}</th><th>{t("version")}</th><th>{t("settings")}</th><th>{f("status")}</th><th>{t("proposedBy")}</th><th>{t("decision")}</th></tr></thead>
          <tbody>
            {versions.map((c) => (
              <tr key={c.id}>
                <td>{v(`rules_${c.key}`)}</td><td>{c.version}</td>
                <td>{c.value.duplicate_threshold != null && <>{t("threshold")}: {c.value.duplicate_threshold}<br /></>}{t("requiredFields")}: {c.value.required.map(f).join(", ") || "—"}</td>
                <td><Chip value={c.status} label={v(`config_${c.status}`)} /></td>
                <td>{c.created_by_name ?? "—"}<br /><span className="muted">{time(c.created_at)}</span></td>
                <td>{c.decided_by_name ? <>{c.decided_by_name}: {c.reason}<br /><span className="muted">{time(c.decided_at)}</span></> : "—"}</td>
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
      {KEYS.map((key) => {
        const active = versions.find((c) => c.key === key && c.status === "active")!;
        const draft = versions.find((c) => c.key === key && c.status === "draft");
        if (draft) return <p key={key} className="notice">{v(`rules_${key}`)}: {t("draftWaiting", { version: draft.version })}</p>;
        return (
          <ActionForm key={`${key}-${active.version}`} action={RULES[key].action} className="panel">
            <h2>{v(`rules_${key}`)}</h2>
            {key === "intake" && (
              <>
                <div className="form-grid">
                  <Field name="duplicate_threshold" label={t("threshold")} type="number" required min={30} max={100} defaultValue={active.value.duplicate_threshold} />
                </div>
                <p className="muted">{t("thresholdHint")}</p>
              </>
            )}
            <fieldset className="checks">
              <legend>{t("requiredFields")}</legend>
              {RULES[key].fields.map((k) => <label key={k}><input type="checkbox" name="required" value={k} defaultChecked={active.value.required.includes(k)} /> {f(k)}</label>)}
            </fieldset>
            <button className="btn btn-main">{t("sendForApproval")}</button>
          </ActionForm>
        );
      })}
      <Versions versions={versions} />
    </>
  );
}

export async function ConfigApprovals() {
  const [versions, { f, v, t }] = await Promise.all([read<ConfigVersion[]>("list_config"), words()]);
  const drafts = versions.filter((c) => c.status === "draft");
  const list = (c: ConfigVersion) => c.value.required.map(f).join(", ") || "—";
  return (
    <>
      {drafts.length === 0 && <p className="panel">{t("nothingToApprove")}</p>}
      {drafts.map((draft) => {
        const active = versions.find((c) => c.key === draft.key && c.status === "active")!;
        return (
          <div className="panel" key={draft.id}>
            <h2>{v(`rules_${draft.key}`)}: {t("compare", { from: active.version, to: draft.version })}</h2>
            <div className="table-wrap">
              <table>
                <thead><tr><th /><th>{t("inUse")}</th><th>{t("proposed")}</th></tr></thead>
                <tbody>
                  {draft.key === "intake" && <tr><th scope="row">{t("threshold")}</th><td>{active.value.duplicate_threshold}</td><td>{draft.value.duplicate_threshold}</td></tr>}
                  <tr><th scope="row">{t("requiredFields")}</th><td>{list(active)}</td><td>{list(draft)}</td></tr>
                </tbody>
              </table>
            </div>
            <ActionForm action="decide_config">
              <input type="hidden" name="config_id" value={draft.id} />
              <div className="field">
                <label htmlFor={`reason-${draft.id}`}>{t("reason")}</label>
                <input id={`reason-${draft.id}`} name="reason" required minLength={5} maxLength={300} className="input" />
              </div>
              <div className="buttons">
                <button className="btn btn-main" name="decision" value="active">{t("approve")}</button>
                <button className="btn" name="decision" value="returned">{t("returnDraft")}</button>
                <button className="btn" name="decision" value="rejected">{t("reject")}</button>
              </div>
            </ActionForm>
          </div>
        );
      })}
      <Versions versions={versions} />
    </>
  );
}
