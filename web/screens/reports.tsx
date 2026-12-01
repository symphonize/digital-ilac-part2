// DEM-05: S32 programme report and S33 governed query. Both count the same records in the database;
// the approved report rule says which measures and filters may be used.
import Link from "next/link";
import { getLocale } from "next-intl/server";
import { call, read } from "@/lib/api";
import { slugFor } from "@/lib/pages";
import type { Measure, Report, ScreenProps } from "./types";
import { Chip, Field, Select, words } from "./ui";

const FILTERS = ["centre", "from", "to"] as const;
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

async function Records({ measure }: { measure: Measure }) {
  const { f, v, t } = await words();
  if (!measure.rows.length) return <p className="panel">{t("noRecords")}</p>;
  return (
    <div className="table-wrap">
      <table>
        <thead><tr><th>{f("ref")}</th><th>{f("centre")}</th><th>{f("status")}</th><th>{t("countedIn")}</th></tr></thead>
        <tbody>{measure.rows.map((r) => <tr key={r.ref}><td className="mono">{r.ref}</td><td>{r.centre}</td><td>{v(`rstatus_${r.status}`)}</td><td><Chip value={r.counted ? "verified" : "pending"} label={t(r.counted ? "yes" : "no")} /></td></tr>)}</tbody>
      </table>
    </div>
  );
}

/** The report for the filters asked, or for all records when the rule does not permit them. */
async function load(query: ScreenProps["query"]) {
  const asked = await call<Report & { as_of: string; figures: Measure[] }>("mis_report", pick(query));
  if (!("error" in asked)) return { report: asked.data, refused: null as string | null, used: query };
  return { report: await read<Report & { as_of: string; figures: Measure[] }>("mis_report"), refused: asked.error, used: {} as ScreenProps["query"] };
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
            <strong>{share(m)}</strong>
            <span>{v(`metric_${m.metric}`)}</span>
            <span className="muted">{t("outOf", { n: m.numerator, d: m.denominator })}</span>
            <Link href={link(m.metric)}>{t("viewRecords")}</Link>
          </li>
        ))}
      </ul>
      {open && (
        <>
          <h2>{v(`metric_${open.metric}`)}</h2>
          <p className="muted">{v(`basis_${open.metric}`)}</p>
          <Records measure={open} />
        </>
      )}
    </>
  );
}

export async function AnalyticalQuery({ query }: ScreenProps) {
  const [{ report, used }, { v, t }] = await Promise.all([load({}), words()]);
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
            <p className="answer-value">{share(answer.data)}</p>
            <p>{t("outOf", { n: answer.data.numerator, d: answer.data.denominator })} · {v(`basis_${answer.data.metric}`)}</p>
            <p className="muted">{t("dashboardFigure", { n: answer.data.dashboard.numerator, d: answer.data.dashboard.denominator })}</p>
          </section>
          <Basis report={answer.data} query={query} />
          <Records measure={answer.data} />
        </>
      )}
    </>
  );
}
