// DEM-01: BOCW registration with validity and renewal, and the household baseline (S12, S13, S39).
import { ActionForm } from "@/components/ActionForm";
import type { HouseholdExtra, Record360 } from "./types";
import { Chip, Field, Select, words } from "./ui";

export const BOCW = ["not_registered", "applied", "registered", "lapsed"];
export const BASELINE = {
  housing: ["own", "rented", "worksite_shelter", "other"],
  ration_card: ["rice_card", "other_card", "none"],
  income_band: ["below_10000", "10000_20000", "above_20000"],
} as const;
const inDays = (n: number) => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(new Date(Date.now() + n * 86_400_000));

/** Registration status as of today: a registration past its validity shows as expired. */
export const bocwState = (p: Record360["person"]) =>
  p.bocw_status === "registered" && p.bocw_valid_until && p.bocw_valid_until < inDays(0) ? "expired" : p.bocw_status;
export const renewalDue = (p: Record360["person"]) => p.bocw_status === "registered" && !!p.bocw_valid_until && p.bocw_valid_until <= inDays(60);

export async function Bocw({ record, extra, edit }: { record: Record360; extra: HouseholdExtra; edit?: boolean }) {
  const { f, v, t, date, time } = await words();
  const p = record.person;
  const state = bocwState(p);
  return (
    <>
      <section className="panel">
        <div className="card-head">
          <h2>{t("bocwRegistration")}</h2>
          <span><Chip value={state === "registered" ? "verified" : state === "expired" || state === "lapsed" ? "rejected" : "pending"} label={v(`bocw_${state}`)} />{renewalDue(p) && <Chip value="review" label={t("renewalDue")} />}</span>
        </div>
        <dl className="kv">
          <div><dt>{f("bocw_number")}</dt><dd className="mono">{p.bocw_number ?? "—"}</dd></div>
          <div><dt>{f("bocw_valid_until")}</dt><dd>{p.bocw_valid_until ? date(p.bocw_valid_until) : "—"}</dd></div>
        </dl>
        {extra.renewals.length > 0 && <ul className="rows">{extra.renewals.map((r) => <li key={r.id}><span>{t("renewedTo", { date: date(r.valid_until) })}</span><span className="mono">{r.reference}</span><span className="muted">{r.by_name} · {time(r.at)}</span></li>)}</ul>}
      </section>
      {edit && (
        <div className="split">
          <ActionForm action="set_bocw" className="panel" key={`bocw-${p.id}-${p.bocw_status}-${p.bocw_valid_until}`}>
            <h2>{t("recordBocw")}</h2>
            <input type="hidden" name="person_id" value={p.id} />
            <div className="form-grid">
              <Select name="bocw_status" label={f("bocw_status")} required defaultValue={p.bocw_status} options={BOCW.map((k) => [k, v(`bocw_${k}`)])} />
              <Field name="bocw_number" label={f("bocw_number")} maxLength={40} defaultValue={p.bocw_number ?? ""} />
              <Field name="bocw_valid_until" label={f("bocw_valid_until")} type="date" defaultValue={p.bocw_valid_until ?? ""} />
            </div>
            <button className="btn">{t("saveBocw")}</button>
          </ActionForm>
          {p.bocw_number && (p.bocw_status === "registered" || p.bocw_status === "lapsed") && (
            <ActionForm action="renew_bocw" className="panel" key={`renew-${p.id}-${p.bocw_valid_until}`} reset>
              <h2>{t("renewBocw")}</h2>
              <input type="hidden" name="person_id" value={p.id} />
              <div className="form-grid">
                <Field name="reference" label={t("renewalReference")} required minLength={3} maxLength={80} />
                <Field name="valid_until" label={t("newValidity")} type="date" required min={inDays(1)} />
              </div>
              <button className="btn btn-main">{t("renewBocw")}</button>
            </ActionForm>
          )}
        </div>
      )}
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
        <ActionForm action="save_baseline" className="panel" key={`base-${record.person.id}-${b?.at ?? ""}`}>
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
      )}
    </>
  );
}
