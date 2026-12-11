// LA-04 Employer Labour Requisition and Worksite Particulars: raised by the employer or the Employment Officer,
// verified by the Employment Officer, reviewed by the Centre supervisor, whose approval opens the vacancies.
import { getMessages } from "next-intl/server";
import { ActionForm } from "@/components/ActionForm";
import { Reveal } from "@/components/Reveal";
import { read } from "@/lib/api";
import type { Role } from "@/lib/roles";
import type { Employer, Worksite } from "./types";
import { Chip, Field, Select, words } from "./ui";

export type Requisition = {
  id: string; ref: string; employer: string; centre: string; raised_on: string; valid_until: string; status: string; by_name: string | null;
  form: Record<string, string>; lines: { trade: string; workers: number; qualification: string; activity: string }[];
  verification: { record: string; briefing: string; unresolved: string; by: string; on: string } | null;
  review: { note: string; by: string; on: string } | null;
};

export const requisitionLabels = async () => ((await getMessages()) as unknown as { la04: Record<string, string> }).la04;
const TONE: Record<string, string> = { submitted: "submitted", verified: "review", approved: "approved", returned: "returned" };
const today = () => new Date().toISOString().slice(0, 10);
const FIELDS = ["representative", "contact", "worksite_name", "location", "site_officer", "starts_on", "ends_on", "working_hours", "duration", "reporting_place", "wage_rate", "wage_basis", "pay_frequency", "pay_method", "conditions", "transport", "accommodation"];

async function Form({ r, employers, sites }: { r?: Requisition; employers?: Employer[]; sites: Worksite[] }) {
  const [l, { v }] = await Promise.all([requisitionLabels(), words()]);
  const id = r?.id ?? "new";
  const field = (name: string, props: React.InputHTMLAttributes<HTMLInputElement> = {}, optional = false) => (
    <Field name={name} id={`${name}-${id}`} label={l[name]} required={!optional} maxLength={300} defaultValue={r?.form[name] ?? ""} {...props} />
  );
  return (
    <ActionForm action="save_requisition" className="panel" reset={!r} key={`${id}-${r?.status}`}>
      {r && <input type="hidden" name="requisition_id" value={r.id} />}
      <div className="form-grid">
        {employers && <Select name="employer_id" id={`emp-${id}`} label={l.employer} required blank options={employers.map((e) => [e.id, `${e.name} · ${e.ref}`])} />}
        <Field name="valid_until" id={`val-${id}`} label={l.valid_until} type="date" required min={today()} defaultValue={r?.valid_until ?? ""} />
        {field("representative")}{field("contact")}
        {field("worksite_name", { list: `sites-${id}` })}{field("location")}{field("site_officer")}
        {field("starts_on", { type: "date" })}{field("ends_on", { type: "date" })}
        {field("working_hours", { placeholder: "09:00 to 17:00" })}{field("duration")}{field("reporting_place")}
        {field("wage_rate", { type: "number", min: 1, step: "0.01", inputMode: "decimal" })}
        <Select name="wage_basis" id={`basis-${id}`} label={l.wage_basis} required defaultValue={r?.form.wage_basis ?? "day"} options={["day", "week", "month"].map((k) => [k, v(`wage_per_${k}`)])} />
        <Select name="pay_frequency" id={`freq-${id}`} label={l.pay_frequency} required defaultValue={r?.form.pay_frequency ?? l.weekly} options={[l.daily, l.weekly, l.fortnightly, l.monthly].map((k) => [k, k])} />
        <Select name="pay_method" id={`pay-${id}`} label={l.pay_method} required defaultValue={r?.form.pay_method ?? l.bank} options={[l.bank, l.cash, l.upi].map((k) => [k, k])} />
        {field("conditions", {}, true)}{field("transport", {}, true)}{field("accommodation", {}, true)}
      </div>
      <datalist id={`sites-${id}`}>{sites.map((s) => <option key={s.id} value={s.name} />)}</datalist>
      <h3>{l.trades}</h3>
      <div className="table-wrap">
        <table className="trade-lines">
          <thead><tr><th>#</th><th>{l.trade}</th><th>{l.workers}</th><th>{l.qualification}</th><th>{l.activity}</th></tr></thead>
          <tbody>{[1, 2, 3, 4, 5].map((n) => {
            const line = r?.lines[n - 1];
            return (
              <tr key={n}><td>{n}</td>
                <td><input name={`trade_${n}`} className="input" maxLength={120} required={n === 1} aria-label={`${l.trade} ${n}`} defaultValue={line?.trade ?? ""} /></td>
                <td><input name={`workers_${n}`} className="input" type="number" min={1} max={5000} required={n === 1} aria-label={`${l.workers} ${n}`} defaultValue={line?.workers ?? ""} /></td>
                <td><input name={`qualification_${n}`} className="input" maxLength={200} aria-label={`${l.qualification} ${n}`} defaultValue={line?.qualification ?? ""} /></td>
                <td><input name={`activity_${n}`} className="input" maxLength={300} aria-label={`${l.activity} ${n}`} defaultValue={line?.activity ?? ""} /></td>
              </tr>
            );
          })}</tbody>
        </table>
      </div>
      <button className="btn btn-main">{r ? l.resubmit : l.submit}</button>
    </ActionForm>
  );
}

export async function RequisitionFacts({ r }: { r: Requisition }) {
  const [l, { v, date }] = await Promise.all([requisitionLabels(), words()]);
  const shown = (k: string) => (k === "starts_on" || k === "ends_on" ? date(r.form[k]) : k === "wage_basis" ? v(`wage_per_${r.form[k]}`) : k === "wage_rate" ? `₹${r.form[k]}` : r.form[k]);
  const rows: [string, string | null | undefined][] = [
    [l.number, r.ref], [l.raised_on, date(r.raised_on)], [l.valid_until, date(r.valid_until)], [l.centre, r.centre], [l.employer, r.employer],
    ...FIELDS.map((k) => [l[k], r.form[k] && shown(k)] as [string, string]),
    [l.verification, r.verification && `${r.verification.record} (${r.verification.by}, ${date(r.verification.on)})`], [l.briefing, r.verification?.briefing], [l.unresolved, r.verification?.unresolved],
    [l.review, r.review && `${r.review.note} (${r.review.by}, ${date(r.review.on)})`]];
  return (
    <>
      <dl className="kv">{rows.filter(([, x]) => x).map(([k, x]) => <div key={k}><dt>{k}</dt><dd>{x}</dd></div>)}</dl>
      <div className="table-wrap">
        <table>
          <thead><tr><th>#</th><th>{l.trade}</th><th>{l.workers}</th><th>{l.qualification}</th><th>{l.activity}</th></tr></thead>
          <tbody>{r.lines.map((x, n) => <tr key={n}><td>{n + 1}</td><td>{x.trade}</td><td>{x.workers}</td><td>{x.qualification || "—"}</td><td>{x.activity || "—"}</td></tr>)}</tbody>
        </table>
      </div>
    </>
  );
}

/** The requisitions as each of the three who sign them works with them. */
export async function Requisitions({ role, employers, sites = [], bare }: { role: Role; employers?: Employer[]; sites?: Worksite[]; bare?: boolean }) {
  const [all, l] = await Promise.all([read<Requisition[]>("list_requisitions"), requisitionLabels()]);
  const list = role === "supervisor" ? all.filter((r) => r.status === "verified") : all;
  if (role === "supervisor" && list.length === 0) return null;
  const decide = (r: Requisition, action: string, fields: React.ReactNode, yes: [string, string]) => (
    <ActionForm action={action} className="step">
      <input type="hidden" name="requisition_id" value={r.id} />
      <div className="form-grid">{fields}</div>
      <div className="buttons"><button className="btn btn-main" name="action" value={yes[0]}>{yes[1]}</button><button className="btn btn-reject" name="action" value="returned">{l.sendBack}</button></div>
    </ActionForm>
  );
  return (
    <>
      {!bare && <h2>{l.title}</h2>}
      {list.length === 0 && <p className="panel">{l.none}</p>}
      <ul className="stack">
        {list.map((r) => (
          <li key={r.id} className="panel">
            <div className="card-head"><h3><span className="mono">{r.ref}</span> · {r.form.worksite_name}</h3><Chip value={TONE[r.status]} label={l[`state_${r.status}`]} /></div>
            <p className="muted">{r.employer} · {r.lines.map((x) => `${x.trade} × ${x.workers}`).join(", ")}</p>
            {r.status === "returned" && <p className="notice">{r.review?.note ?? r.verification?.record}</p>}
            <p className="links"><a href={`/print/la-04?id=${r.id}`} target="_blank">{l.print}</a></p>
            <Reveal label={l.view}><RequisitionFacts r={r} /></Reveal>
            {role === "employment" && r.status === "submitted" && (
              <Reveal label={l.verifyTitle} main>
                {decide(r, "verify_requisition", <><Field name="record" id={`rec-${r.id}`} label={l.verification} required minLength={5} maxLength={300} /><Field name="briefing" id={`brf-${r.id}`} label={l.briefing} maxLength={300} /><Field name="unresolved" id={`unr-${r.id}`} label={l.unresolved} maxLength={300} /></>, ["verified", l.verify])}
              </Reveal>
            )}
            {role === "supervisor" && <Reveal label={l.reviewTitle} main>{decide(r, "review_requisition", <Field name="note" id={`note-${r.id}`} label={l.review} required minLength={5} maxLength={300} wide />, ["approved", l.approve])}</Reveal>}
            {(role === "employer" || role === "employment") && r.status === "returned" && <Reveal label={l.correct} main><Form r={r} employers={employers} sites={sites} /></Reveal>}
          </li>
        ))}
      </ul>
      {(role === "employer" || role === "employment") && <Reveal label={l.raise} main><Form employers={employers} sites={sites} /></Reveal>}
    </>
  );
}

/** The printed LA-04 with the three signatures it asks for. */
export async function RequisitionSheet({ r }: { r: Requisition }) {
  const l = await requisitionLabels();
  return (
    <article className="la-sheet">
      <h1>{l.sheetTitle}</h1>
      <RequisitionFacts r={r} />
      <p>{l.note}</p>
      <div className="signatures">{[[l.signEmployer, r.form.representative], [l.signOfficer, r.verification?.by ?? ""], [l.signSupervisor, r.review?.by ?? ""]].map(([role, name]) => <div key={role}><span>{name}</span><strong>{role}</strong></div>)}</div>
    </article>
  );
}
