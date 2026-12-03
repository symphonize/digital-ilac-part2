// DEM-01: BOCW registration with validity and renewal, and the household baseline (S12, S13, S39).
import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { ActionForm } from "@/components/ActionForm";
import { EditToggle } from "@/components/EditToggle";
import { bocwState, bocwTone, renewalDue } from "@/lib/bocw";
import { slugFor } from "@/lib/pages";
import type { Role } from "@/lib/roles";
import { BocwActions } from "./bocw";
import type { HouseholdExtra, Record360 } from "./types";
import { Chip, Field, Select, words } from "./ui";

export const BOCW = ["not_registered", "applied", "registered", "lapsed"];
export const BASELINE = {
  housing: ["own", "rented", "worksite_shelter", "other"],
  ration_card: ["rice_card", "other_card", "none"],
  income_band: ["below_10000", "10000_20000", "above_20000"],
} as const;
const NOTE: Record<string, string> = { registered: "bocwRegisteredNote", expired: "bocwExpiredNote", lapsed: "bocwExpiredNote", applied: "bocwAppliedNote", not_registered: "bocwNoneNote" };

export async function Bocw({ record, extra, edit }: { record: Record360; extra: HouseholdExtra; edit?: Role }) {
  const { f, v, t, date, time } = await words();
  const p = record.person;
  const state = bocwState(p);
  const app = record.bocw_app;
  const l = await getTranslations("la01");
  return (
    <>
      <section className="panel">
        <div className="card-head">
          <h2>{t("bocwRegistration")}</h2>
          <span><Chip value={bocwTone(state)} label={v(`bocw_${state}`)} />{renewalDue(p) && <Chip value="review" label={t("renewalDue")} />}</span>
        </div>
        <p className="muted">{t(NOTE[state])}</p>
        <dl className="kv">
          {app && <div><dt>{l("bocwApplication")}</dt><dd><span className="mono">{app.worker_no}</span> · {v(`app_${app.status}`)}{edit && <> · <Link href={`/${slugFor("S45")}?id=${app.id}`}>{l("open")}</Link></>}</dd></div>}
          <div><dt>{f("bocw_number")}</dt><dd className="mono">{p.bocw_number ?? "—"}</dd></div>
          <div><dt>{f("bocw_valid_until")}</dt><dd>{p.bocw_valid_until ? date(p.bocw_valid_until) : "—"}</dd></div>
        </dl>
        {extra.renewals.length > 0 && <ul className="rows">{extra.renewals.map((r) => <li key={r.id}><span>{t("renewedTo", { date: date(r.valid_until) })}</span><span className="mono">{r.reference}</span><span className="muted">{r.by_name} · {time(r.at)}</span></li>)}</ul>}
      </section>
      {edit && <BocwActions personId={p.id} number={p.bocw_number} expired={state === "expired" || state === "lapsed"} role={edit} open={app?.status === "pending" || app?.status === "returned"} />}
    </>
  );
}

export async function Baseline({ record, extra, edit }: { record: Record360; extra: HouseholdExtra; edit?: boolean }) {
  const { f, v, t, time } = await words();
  const b = extra.baseline;
  const choose = (key: keyof typeof BASELINE) => (
    <Select name={key} label={f(key)} required blank defaultValue={b?.[key]} options={BASELINE[key].map((k) => [k, v(`${key}_${k}`)])} />
  );
  return (
    <>
      <section className="panel">
        <div className="card-head"><h2>{t("baseline")}</h2>{b && <span className="muted">{b.by_name} · {time(b.at)}</span>}</div>
        {b ? (
          <dl className="kv">
            {(Object.keys(BASELINE) as (keyof typeof BASELINE)[]).map((k) => <div key={k}><dt>{f(k)}</dt><dd>{v(`${k}_${b[k]}`)}</dd></div>)}
            <div><dt>{f("native_district")}</dt><dd>{b.native_district}</dd></div>
            <div><dt>{f("earning_members")}</dt><dd>{b.earning_members}</dd></div>
            <div><dt>{f("school_age_children")}</dt><dd>{b.school_age_children}</dd></div>
            <div><dt>{f("bank_account")}</dt><dd>{t(b.bank_account ? "yes" : "no")}</dd></div>
          </dl>
        ) : <p className="muted">{t("noBaseline")}</p>}
      </section>
      {edit && (
        <EditToggle key={`base-${record.person.id}-${b?.at ?? ""}`} saved={!!b} edit={t("editDetails")} cancel={t("cancelEdit")}>
        <ActionForm action="save_baseline" className="panel">
          <h2>{t("recordBaseline")}</h2>
          <input type="hidden" name="person_id" value={record.person.id} />
          <div className="form-grid">
            {choose("housing")}{choose("ration_card")}{choose("income_band")}
            <Field name="native_district" label={f("native_district")} required minLength={2} maxLength={80} defaultValue={b?.native_district ?? ""} />
            <Field name="earning_members" label={f("earning_members")} type="number" required min={0} max={20} defaultValue={b?.earning_members} />
            <Field name="school_age_children" label={f("school_age_children")} type="number" required min={0} max={20} defaultValue={b?.school_age_children} />
          </div>
          <div className="checks"><label><input type="checkbox" name="bank_account" value="true" defaultChecked={b?.bank_account} /> {f("bank_account")}</label></div>
          <button className="btn btn-main">{t("saveBaseline")}</button>
        </ActionForm>
        </EditToggle>
      )}
    </>
  );
}
