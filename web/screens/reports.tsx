// DEM-05: S32 programme report and S33 governed query. Both count the same records in the database;
// the approved report rule says which measures and filters may be used.
import Link from "next/link";
import { getLocale } from "next-intl/server";
import { call, read } from "@/lib/api";
import { slugFor } from "@/lib/pages";
import { ReferralBreakdown, ScholarshipOutcomes } from "./outcomes";
import type { RecordDetail } from "./types";
import type { CaseAction, Measure, Report, ScreenProps } from "./types";
import { Chip, Field, Select, words } from "./ui";

const FILTERS = ["centre", "from", "to"] as const;
/** KPI-34, 36 and 37 are numbers of dependents; the others read as a rate. */
const COUNTS = ["dependents_counselled", "interest_assessed", "iecp_prepared", "iecp_active", "plans_completed", "followups_pending"];
const KPI: Record<string, string> = { dependents_counselled: "KPI-34", appointments_completed: "KPI-35", interest_assessed: "KPI-36", iecp_prepared: "KPI-37" };
const headline = (m: Measure) => (COUNTS.includes(m.metric) ? String(m.numerator) : share(m));
const pick = (query: ScreenProps["query"]) => Object.fromEntries(FILTERS.flatMap((k) => (query[k] ? [[k, query[k]!]] : [])));
const share = (m: { numerator: number; denominator: number }) => (m.denominator ? `${Math.round((100 * m.numerator) / m.denominator)}%` : "—");

async function Filters({ report, query, children }: { report: Report; query: ScreenProps["query"]; children?: React.ReactNode }) {
  const [{ f, t }, locale] = await Promise.all([words(), getLocale()]);
  const centres = report.available.map((c) => [c.code, locale === "te" ? c.name_te : c.name_en] as [string, string]);
  return (
    <form method="get" className="panel toolbar" key={JSON.stringify(query)}>
      {children}
      {report.filters.includes("centre") && <Select name="centre" label={f("centre")} blank defaultValue={query.centre} options={centres} />}
      {report.filters.includes("period") && (
        <>
          <Field name="from" label={t("fromDate")} type="date" defaultValue={query.from} />
          <Field name="to" label={t("toDate")} type="date" defaultValue={query.to} />
        </>
      )}
      <button className="btn btn-main">{t(children ? "runQuery" : "apply")}</button>
    </form>
  );
}

async function Basis({ report, query }: { report: Report & { as_of: string }; query: ScreenProps["query"] }) {
  const [{ t, time, date }, locale] = await Promise.all([words(), getLocale()]);
  const names = report.centres.map((code) => { const c = report.available.find((x) => x.code === code); return c ? (locale === "te" ? c.name_te : c.name_en) : code; });
  return (
    <p className="muted">
      {t("asOf", { time: time(report.as_of) })} · {t("scope", { centres: names.join(", ") })} · {query.from || query.to ? `${query.from ? date(query.from) : "…"} – ${query.to ? date(query.to) : "…"}` : t("allDates")} · {t("reportRule", { version: report.version })}
    </p>
  );
}

/** The record behind a line: references, stages and dates. */
async function Opened({ reference, close, centres }: { reference: string; close: string; centres: Report["available"] }) {
  const [found, { f, v, t, date }] = await Promise.all([read<RecordDetail>("record_detail", { ref: reference }), words()]);
  const centre = (code: string) => centres.find((x) => x.code === code)?.name_en ?? code;
  return (
    <section className="panel opened" id="record">
      <div className="card-head"><h3>{t("recordTitle", { ref: reference })}</h3><Link className="btn btn-small" href={close}>{t("closeRecord")}</Link></div>
      {found.welfare && <dl className="kv"><div><dt>{f("ref")}</dt><dd className="mono">{found.welfare.ref}</dd></div><div><dt>{f("centre")}</dt><dd>{centre(found.welfare.centre)}</dd></div><div><dt>{t("referralWord")}</dt><dd>{found.welfare.scheme}</dd></div><div><dt>{f("status")}</dt><dd>{v(`rstatus_${found.welfare.status}`)}</dd></div><div><dt>{t("dueDate")}</dt><dd>{date(found.welfare.due)}</dd></div></dl>}
      {found.cases.map((c) => (
        <div key={c.ref}>
          <dl className="kv"><div><dt>{f("ref")}</dt><dd className="mono">{c.ref} · {c.member_ref} · {c.worker_ref}</dd></div><div><dt>{f("centre")}</dt><dd>{centre(c.centre)}</dd></div><div><dt>{f("status")}</dt><dd>{v(`cstatus_${c.status}`)}</dd></div><div><dt>{t("sessions")}</dt><dd>{c.sessions}</dd></div></dl>
          {c.referrals.length > 0 && <div className="table-wrap"><table><thead><tr><th>{t("referralWord")}</th><th>{t("stageNow")}</th><th>{t("validationStatus")}</th><th>{f("applied_on")}</th></tr></thead><tbody>{c.referrals.map((r, i) => <tr key={i}><td>{r.programme} · {r.institution}<br /><span className="muted">{v(`edkind_${r.kind}`)}</span></td><td>{v(`edref_${r.status}`)}</td><td>{v(`validation_${r.validation}`)}{r.verified_at && ` · ${date(r.verified_at)}`}</td><td>{r.applied_on ? date(r.applied_on) : "—"}</td></tr>)}</tbody></table></div>}
          {c.actions.length > 0 && <ul className="rows">{c.actions.map((a, i) => <li key={i}><span>{a.title}</span><span className="muted">{v(`mile_${a.status}`)} · {date(a.due)}</span></li>)}</ul>}
        </div>
      ))}
      {!found.welfare && found.cases.length === 0 && <p className="muted">{t("notFound")}</p>}
    </section>
  );
}

async function Records({ measure, centres, here, opened }: { measure: Measure; centres: Report["available"]; here: Record<string, string>; opened?: string }) {
  const { f, v, t } = await words();
  const path = (extra: Record<string, string>) => `?${new URLSearchParams({ ...here, ...extra })}`;
  if (!measure.rows.length) return <p className="panel">{t("noRecords")}</p>;
  return (
    <>
    {opened && <Opened reference={opened} close={path({})} centres={centres} />}
    <div className="table-wrap">
      <table>
        <thead><tr><th>{f("ref")}</th><th>{f("centre")}</th><th>{f("status")}</th><th>{t("countedIn")}</th></tr></thead>
        <tbody>{measure.rows.map((r) => <tr key={r.ref}><td className="mono"><Link href={`${path({ record: r.ref })}#record`}>{r.ref}</Link></td><td>{centres.find((x) => x.code === r.centre)?.name_en ?? r.centre}</td><td>{v(`rstatus_${r.status}`)}</td><td><Chip value={r.counted ? "verified" : "pending"} label={t(r.counted ? "yes" : "no")} /></td></tr>)}</tbody>
      </table>
    </div>
    </>
  );
}

/** The report for the filters asked, or for all records when the rule does not permit them. */
async function load(query: ScreenProps["query"]) {
  const asked = await call<Report & { as_of: string; figures: Measure[] }>("mis_report", pick(query));
  if (!("error" in asked)) return { report: asked.data, refused: null as string | null, used: query };
  return { report: await read<Report & { as_of: string; figures: Measure[] }>("mis_report"), refused: asked.error, used: {} as ScreenProps["query"] };
}

async function ActionSummary() {
  const [rows, { f, t, date }] = await Promise.all([read<CaseAction[]>("case_actions"), words()]);
  return (
    <>
      <h2>{t("actionSummary")}</h2>
      <p className="muted">{t("actionSummaryHelp")}</p>
      {rows.length === 0 ? <p className="panel">{t("noRecords")}</p> : (
        <div className="table-wrap">
          <table>
            <thead><tr><th>{f("ref")}</th><th>{f("worker_ref")}</th><th>{t("nextAction")}</th><th>{t("dueDate")}</th><th>{f("status")}</th></tr></thead>
            <tbody>{rows.map((r) => <tr key={r.ref}><td className="mono">{r.ref}</td><td className="mono">{r.worker_ref}</td><td>{r.action}</td><td>{date(r.due)}</td><td><Chip value={r.overdue ? "rejected" : "pending"} label={t(r.overdue ? "deadlineFlag" : "onTrack")} /></td></tr>)}</tbody>
          </table>
        </div>
      )}
    </>
  );
}

export async function Dashboards({ query }: ScreenProps) {
  const [{ report, refused, used }, { v, t }] = await Promise.all([load(query), words()]);
  const open = report.figures.find((m) => m.metric === query.metric);
  const link = (metric: string) => `/${slugFor("S32")}?${new URLSearchParams({ ...pick(used), metric })}`;
  return (
    <>
      <Filters report={report} query={used} />
      {refused && <p className="notice notice-error" role="alert">{t(`refused_${refused}`)}</p>}
      <Basis report={report} query={used} />
      <ul className="counts measures">
        {report.figures.map((m) => (
          <li key={m.metric} className="panel">
            <strong>{headline(m)}</strong>
            <span>{KPI[m.metric] && <><span className="kpi">{KPI[m.metric]}</span> </>}{v(`metric_${m.metric}`)}</span>
            <span className="muted">{t("outOf", { n: m.numerator, d: m.denominator })}</span>
            <Link href={link(m.metric)}>{t("viewRecords")}</Link>
          </li>
        ))}
      </ul>
      {open && (
        <>
          <h2>{v(`metric_${open.metric}`)}</h2>
          <p className="muted">{v(`basis_${open.metric}`)}</p>
          <Records measure={open} centres={report.available} here={{ ...pick(used), metric: open.metric }} opened={query.record} />
        </>
      )}
      <ReferralBreakdown filters={pick(used)} />
      <ScholarshipOutcomes filters={pick(used)} />
      <ActionSummary />
    </>
  );
}

export async function AnalyticalQuery({ query }: ScreenProps) {
  const [{ report, used }, { v, t, time, date }] = await Promise.all([load({}), words()]);
  const answer = query.metric ? await call<Report & Measure & { as_of: string; reconciled: boolean; dashboard: Measure }>("governed_query", { metric: query.metric, ...pick(query) }) : null;
  return (
    <>
      <p className="muted">{t("queryHelp")}</p>
      <Filters report={report} query={answer ? query : used}>
        <Select name="metric" label={t("question")} required blank defaultValue={query.metric} options={report.metrics.map((m) => [m, v(`question_${m}`)])} />
      </Filters>
      {answer && "error" in answer && <p className="notice notice-error" role="alert">{t(`refused_${answer.error}`)}</p>}
      {answer && "data" in answer && (
        <>
          <section className="panel answer">
            <div className="card-head"><h2>{v(`question_${answer.data.metric}`)}</h2><Chip value={answer.data.reconciled ? "verified" : "rejected"} label={t(answer.data.reconciled ? "reconciled" : "notReconciled")} /></div>
            <p className="answer-value">{headline(answer.data)}</p>
            <p>{v(`basis_${answer.data.metric}`)}</p>
            <dl className="basis">
              <div><dt>{t("numerator")}</dt><dd>{answer.data.numerator}</dd></div>
              <div><dt>{t("denominator")}</dt><dd>{answer.data.denominator} ({share(answer.data)})</dd></div>
              <div><dt>{t("filterCentre")}</dt><dd>{answer.data.centres.map((code) => answer.data.available.find((x) => x.code === code)?.name_en ?? code).join(", ")}</dd></div>
              <div><dt>{t("filterPeriod")}</dt><dd>{query.from || query.to ? `${query.from ? date(query.from) : "…"} – ${query.to ? date(query.to) : "…"}` : t("allDates")}</dd></div>
              <div><dt>{t("calculation")}</dt><dd>{answer.data.denominator ? `${answer.data.numerator} ÷ ${answer.data.denominator} × 100 = ${share(answer.data)}` : "—"}</dd></div>
              <div><dt>{t("asOfLabel")}</dt><dd>{time(answer.data.as_of)}</dd></div>
              <div><dt>{t("dashboardLabel")}</dt><dd>{answer.data.dashboard.numerator} / {answer.data.dashboard.denominator}</dd></div>
            </dl>
          </section>
          <Basis report={answer.data} query={query} />
          <Records measure={answer.data} centres={answer.data.available} here={{ ...pick(query), metric: answer.data.metric }} opened={query.record} />
        </>
      )}
    </>
  );
}
