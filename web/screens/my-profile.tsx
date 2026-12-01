// S39 the worker's own profile: details, QR code, labour e-card, identifiers, consent and correction requests.
import { CreditCard, Printer } from "lucide-react";
import { ActionForm } from "@/components/ActionForm";
import { read } from "@/lib/api";
import { ECard, Qr } from "./card";
import { Members } from "./person";
import type { Record360 } from "./types";
import { Chip, Field, Select, words } from "./ui";

const CORRECTABLE = ["name_en", "name_te", "dob", "mobile", "address", "occupation"];

const age = (dob: string) => Math.floor((Date.now() - new Date(dob).getTime()) / (365.2425 * 86_400_000));

export async function MyProfile() {
  const [record, { f, v, t, date, time, name }] = await Promise.all([read<Record360 | null>("get_person"), words()]);
  if (!record) return <p className="panel">{t("noOwnRecord")}</p>;
  const p = record.person;
  const bocw = record.documents.find((d) => d.kind === "bocw_card");
  const facts: [string, React.ReactNode][] = [
    ["ref", <span key="r" className="mono">{p.ref}</span>], ["name_en", p.name_en], ["name_te", p.name_te && <span key="n" lang="te">{p.name_te}</span>],
    ["gender", p.gender && v(p.gender)], ["dob", p.dob && `${date(p.dob)} (${t("ageYears", { n: age(p.dob) })})`],
    ["mobile", p.mobile && `XXXXXX${p.mobile.slice(-4)}`], ["occupation", p.occupation], ["address", p.address],
    ["centre", record.centre && name(record.centre)],
  ];
  return (
    <>
      <div className="actions">
        <a className="btn" href="/print/acknowledgement" target="_blank"><Printer aria-hidden="true" />{t("printAck")}</a>
        <a className="btn" href="/print/e-card" target="_blank"><CreditCard aria-hidden="true" />{t("printCard")}</a>
      </div>
      <div className="split">
        <section className="panel">
          <div className="card-head"><h2>{t("profileCard")}</h2><Chip value={p.status} label={v(p.status)} /></div>
          <dl className="kv">{facts.map(([key, value]) => <div key={key}><dt>{f(key)}</dt><dd>{value || "—"}</dd></div>)}</dl>
        </section>
        <section className="panel">
          <div className="card-head"><h2>{t("myQr")}</h2></div>
          <p className="muted">{t("qrHelp")}</p>
          <Qr value={p.ref} label={t("myQr")} />
        </section>
      </div>
      <section className="panel">
        <div className="card-head"><h2>{t("eCard")}</h2></div>
        <ECard record={record} />
      </section>

      <h2>{t("identifiers")}</h2>
      {p.bocw_number || bocw?.status === "verified" ? (
        <div className="table-wrap">
          <table>
            <thead><tr><th>{t("type")}</th><th>{t("number")}</th><th>{f("status")}</th></tr></thead>
            <tbody><tr><td>{t("bocwRegistration")}</td><td className="mono">{p.bocw_number ?? "—"}</td><td><Chip value={bocw?.status ?? "pending"} label={v(bocw?.status ?? "pending")} /></td></tr></tbody>
          </table>
        </div>
      ) : <p className="panel">{t("noIdentifiers")}</p>}

      <h2>{t("household")}</h2>
      <p className="muted">{t("adultPrivacy")}</p>
      <Members record={record} />

      <h2>{t("documents")}</h2>
      <ul className="panel rows">{record.documents.map((d) => <li key={d.kind}><span>{v(`doc_${d.kind}`)}</span><Chip value={d.status} label={v(d.status)} /></li>)}</ul>

      <h2>{t("consent")}</h2>
      <ul className="panel rows">
        {["registration", "notices", "referral"].map((purpose) => {
          const c = record.consents.find((x) => x.purpose === purpose);
          return (
            <li key={purpose}>
              <span>{v(`consent_${purpose}`)}</span>
              <Chip value={c?.given ? "active" : "pending"} label={t(c?.given ? "given" : "notGiven")} />
              {c && <span className="muted">{time(c.at)}</span>}
              {purpose !== "registration" && (
                <ActionForm action="record_consent" className="inline">
                  <input type="hidden" name="purpose" value={purpose} />
                  <input type="hidden" name="given" value={String(!c?.given)} />
                  <button className="btn btn-small">{t(c?.given ? "withdraw" : "give")}</button>
                </ActionForm>
              )}
            </li>
          );
        })}
      </ul>

      <ActionForm action="request_correction" className="panel" reset>
        <div className="card-head"><h2>{t("requestCorrection")}</h2></div>
        <p className="muted">{t("correctionHelp")}</p>
        <div className="form-grid">
          <Select name="field" label={t("field")} required blank options={CORRECTABLE.map((k) => [k, f(k)])} />
          <Field name="new_value" label={t("newValue")} required minLength={2} maxLength={300} placeholder={t("newValueHint")} />
          <Field name="reason" label={t("reason")} required minLength={5} maxLength={300} wide />
        </div>
        <button className="btn btn-main">{t("submitCorrection")}</button>
      </ActionForm>
      {record.corrections.length > 0 && (
        <ul className="panel rows">
          {record.corrections.map((c) => (
            <li key={c.id}><span>{f(c.field)}: {c.new_value}</span><Chip value={c.status} label={v(`corr_${c.status}`)} />{c.decision_reason && <span className="muted">{c.decision_reason}</span>}</li>
          ))}
        </ul>
      )}
    </>
  );
}
