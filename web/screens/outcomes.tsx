// Counselling as the Centre supervisor and the District officer see it: validation of submitted outcomes, a dependent's
// service history, what is overdue or unresolved, and where referred dependents and scholarships stand.
import Link from "next/link";
import { ActionForm } from "@/components/ActionForm";
import { read } from "@/lib/api";
import { CENTRES } from "@/lib/accounts";
import { slugFor } from "@/lib/pages";
import { validationTone } from "./counselling";
import type { Monitor, Outcome, ScreenProps, Timeline } from "./types";
import { Chip, Field, Select, words } from "./ui";

const STATES = ["submitted", "validated", "returned", "rejected"] as const;

export async function OutcomeValidation({ query }: ScreenProps) {
  const [rows, { f, v, t, date }] = await Promise.all([read<Outcome[]>("list_outcomes"), words()]);
  const state = STATES.find((s) => s === query.outcome) ?? "submitted";
  const q = (query.find ?? "").toLowerCase();
  const shown = rows.filter((r) => r.validation === state && (!q || `${r.case_ref} ${r.member_ref} ${r.worker_ref} ${r.programme} ${r.institution}`.toLowerCase().includes(q)));
  return (
    <section id="outcomes">
      <h2>{t("outcomesTitle")}</h2>
      <nav className="tabs">
        {STATES.map((s) => <Link key={s} href={`/${slugFor("S15")}?outcome=${s}#outcomes`} aria-current={s === state ? "page" : undefined}>{v(`validation_${s}`)} ({rows.filter((r) => r.validation === s).length})</Link>)}
      </nav>
      <form method="get" className="search"><input type="hidden" name="outcome" value={state} /><label htmlFor="find-outcome" className="sr-only">{t("search")}</label><input id="find-outcome" name="find" className="input" defaultValue={query.find ?? ""} placeholder={t("findCase")} /><button className="btn">{t("search")}</button></form>
      {shown.length === 0 ? <p className="panel">{state === "submitted" && !q ? t("nothingSubmitted") : t("noMatches")}</p> : (
        <ul className="stack">
          {shown.map((r) => (
            <li key={r.id} className="panel">
              <div className="card-head"><h3><span className="kpi">{v(`edkind_${r.kind}`)}</span> {r.programme} · {r.institution}</h3><span className="head-side-row"><Chip value="pending" label={v(`edref_${r.status}`)} /><Chip value={validationTone(r.validation)} label={v(`validation_${r.validation}`)} /></span></div>
              <dl className="kv">
                <div><dt>{f("ref")}</dt><dd className="mono">{r.case_ref} · {r.member_ref} · {r.worker_ref}</dd></div>
                <div><dt>{f("evidence")}</dt><dd>{r.evidence ?? "—"}</dd></div>
                {r.application_ref && <div><dt>{f("application_ref")}</dt><dd>{r.application_ref}</dd></div>}
                {r.receipt_ref && <div><dt>{f("receipt_ref")}</dt><dd>{r.receipt_ref}</dd></div>}
                {r.submitted_at && <div><dt>{t("submittedOn")}</dt><dd>{date(r.submitted_at)}</dd></div>}
                {r.verify_note && <div><dt>{t("supervisorRemarks")}</dt><dd>{r.verify_note}</dd></div>}
                {r.verified_by && <div><dt>{t("validatedShort")}</dt><dd>{r.verified_by} · {date(r.verified_at)}</dd></div>}
              </dl>
              <p className="head-side-row">
                {r.has_file ? <a className="btn btn-small" href={`/outcome-files/${r.id}`} target="_blank">{t("viewProof")}</a> : <span className="muted">{t("noProofFile")}</span>}
                <Link className="btn btn-small" href={`/${slugFor("S19")}?case=${r.case_id}#timeline`}>{t("serviceHistory")}</Link>
              </p>
              {r.validation === "submitted" && (
                <ActionForm action="verify_outcome" className="step">
                  <input type="hidden" name="referral_id" value={r.id} />
                  <div className="form-grid"><Field name="note" id={`vn-${r.id}`} label={t("whatChecked")} required minLength={5} maxLength={300} wide /></div>
                  <div className="buttons">
                    <button className="btn btn-main" name="decision" value="validated">{t("validateOutcome")}</button>
                    <button className="btn" name="decision" value="returned">{t("returnOutcome")}</button>
                    <button className="btn btn-reject" name="decision" value="rejected">{t("rejectOutcome")}</button>
                  </div>
                </ActionForm>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

/** On the referral and service timeline: everything done for one dependent, in order. */
export async function DependentTimeline({ query }: ScreenProps) {
  const [watch, line, { v, t, time }] = await Promise.all([read<Monitor>("counselling_monitor"), query.case ? read<Timeline | null>("service_timeline", { case_id: query.case }) : null, words()]);
  const label = (i: Timeline["items"][number]) => (i.kind === "event" ? v(`event_counselling_${i.code}`) : i.kind === "session" ? `${t("sessionWord")} · ${v(`appt_${i.code}`)}` : i.kind === "action" ? `${t("agreedAction")} · ${v(`mile_${i.code}`)}` : `${t("referralWord")} · ${v(`edref_${i.code}`)}`);
  return (
    <section id="timeline">
      <h2>{t("dependentHistory")}</h2>
      <form method="get" className="panel toolbar">
        <Select name="case" label={t("counsellingCase")} blank defaultValue={query.case} options={watch.cases.map((c) => [c.id, `${c.ref} · ${c.member_name ?? c.member_ref}`])} />
        <button className="btn btn-main">{t("showHistory")}</button>
      </form>
      {line && (
        <>
          <p className="muted">{line.ref} · {line.member_name} · {line.member_ref} · {line.worker_ref}</p>
          <ol className="panel timeline">{line.items.map((i, n) => <li key={n}><strong>{label(i)}</strong><span>{[i.title, i.by_name].filter(Boolean).join(" · ")}</span><span className="muted">{time(i.at)}</span></li>)}</ol>
        </>
      )}
    </section>
  );
}

const centreName = (code: string) => CENTRES.find((c) => c.code === code)?.name_en ?? code;

export async function CounsellingMonitor({ user, query }: ScreenProps) {
  const [watch, { f, v, t, date }] = await Promise.all([read<Monitor>("counselling_monitor"), words()]);
  const centres = [...new Set(watch.cases.map((c) => c.centre))];
  const of = <T extends { centre: string }>(list: T[]) => list.filter((x) => !query.centre || x.centre === query.centre);
  const link = (caseId: string, ref: string) => (user.role === "supervisor" ? <Link className="mono" href={`/${slugFor("S19")}?case=${caseId}#timeline`}>{ref}</Link> : <span className="mono">{ref}</span>);
  const table = (head: string[], rows: React.ReactNode[], empty: string) => (rows.length === 0 ? <p className="panel">{empty}</p> : <div className="table-wrap"><table><thead><tr>{head.map((h) => <th key={h}>{h}</th>)}</tr></thead><tbody>{rows}</tbody></table></div>);
  return (
    <>
      <h2>{t("monitorTitle")}</h2>
      {user.role === "district" && (
        <form method="get" className="panel toolbar"><Select name="centre" label={f("centre")} blank defaultValue={query.centre} options={centres.map((c) => [c, centreName(c)])} /><button className="btn btn-main">{t("apply")}</button></form>
      )}
      <h3>{t("overdueTitle")} ({of(watch.overdue).length})</h3>
      {table([f("ref"), f("centre"), t("agreedAction"), f("responsible"), t("dueDate"), f("status")],
        of(watch.overdue).map((x, n) => <tr key={n}><td>{link(x.case_id, x.ref)}</td><td>{centreName(x.centre)}</td><td>{x.title}</td><td>{x.responsible ?? "—"}</td><td>{date(x.due)}</td><td><Chip value="rejected" label={v(`mile_${x.status}`)} /></td></tr>), t("nothingOverdue"))}
      <h3>{t("unresolvedTitle")} ({of(watch.unresolved).length})</h3>
      {table([f("ref"), f("centre"), t("referralWord"), t("stageNow"), t("validationStatus"), f("deadline")],
        of(watch.unresolved).map((x, n) => <tr key={n}><td>{link(x.case_id, x.ref)}</td><td>{centreName(x.centre)}</td><td>{x.title}<br /><span className="muted">{v(`edkind_${x.kind}`)}</span></td><td>{v(`edref_${x.status}`)}</td><td>{x.validation === "none" ? "—" : v(`validation_${x.validation}`)}</td><td>{x.due ? date(x.due) : "—"}{x.late && <><br /><Chip value="rejected" label={f("overdue")} /></>}</td></tr>), t("nothingUnresolved"))}
      <h3>{t("closureTitle")} ({of(watch.closures).length})</h3>
      {table([f("ref"), f("centre"), f("mentor")], of(watch.closures).map((x) => <tr key={x.case_id}><td>{link(x.case_id, x.ref)}</td><td>{centreName(x.centre)}</td><td>{x.counsellor}</td></tr>), t("nothingToClose"))}
    </>
  );
}

const PARTS = ["verified", "unverified", "applied", "proposed", "not_admitted"] as const;

export async function ReferralBreakdown({ filters }: { filters: Record<string, string> }) {
  const [data, { t }] = await Promise.all([read<Record<(typeof PARTS)[number] | "total", number>>("referral_breakdown", filters), words()]);
  return (
    <>
      <h2>{t("breakdownTitle")}</h2>
      <section className="panel breakdown">
        {PARTS.map((k) => (
          <div key={k}>
            <span>{t(`part_${k}`)}</span>
            <span className="bar" aria-hidden="true"><span className={`fill fill-${k}`} style={{ width: `${data.total ? (100 * data[k]) / data.total : 0}%` }} /></span>
            <strong>{data[k]}</strong>
          </div>
        ))}
        <p className="muted">{t("breakdownBase", { n: data.total })}</p>
      </section>
    </>
  );
}

const SUPPORT = ["applied", "sanctioned", "received", "validated"] as const;

export async function ScholarshipOutcomes({ filters }: { filters: Record<string, string> }) {
  const [data, { t }] = await Promise.all([read<Record<(typeof SUPPORT)[number] | "referred", number>>("scholarship_breakdown", filters), words()]);
  return (
    <>
      <h2>{t("scholarshipOutcomes")}</h2>
      <section className="panel breakdown">
        {SUPPORT.map((k) => (
          <div key={k}>
            <span>{t(`support_${k}`)}</span>
            <span className="bar" aria-hidden="true"><span className={`fill${k === "validated" ? " fill-verified" : ""}`} style={{ width: `${data.referred ? (100 * data[k]) / data.referred : 0}%` }} /></span>
            <strong>{data[k]}</strong>
          </div>
        ))}
        <p className="muted">{t("supportBase", { n: data.referred })}</p>
      </section>
    </>
  );
}
