// The rest of the Assistant Labour Officer's menu: workers (S48, S50-S52), applications and reports (S49, S53, S62),
// jurisdiction (S54) and grievances (S55-S61).
import { CreditCard } from "lucide-react";
import Link from "next/link";
import { getMessages } from "next-intl/server";
import { ActionForm } from "@/components/ActionForm";
import { Progress, Sheet, type Step } from "@/components/BocwParts";
import { SearchBox } from "@/components/SearchBox";
import { read } from "@/lib/api";
import { type ApplicationList, type BoardWorker, CHOICES, choiceText } from "@/lib/bocw-form";
import { CATEGORIES, type ChowkReport, type Edit, type EnrolReport, type Grievance, type Mandal } from "@/lib/grievance";
import { slugFor } from "@/lib/pages";
import { bocwLabels } from "./bocw";
import { Figures } from "./figures";
import type { ScreenProps } from "./types";
import { Chip, Field, Select, words } from "./ui";

const page = (code: string, query = "") => `/${slugFor(code)}${query}`;
async function context() {
  const [w, l, messages] = await Promise.all([words(), bocwLabels(), getMessages()]);
  const a = (messages as unknown as { alo: Record<string, string> }).alo;
  return { ...w, l, a };
}

function Table({ head, rows, empty }: { head: string[]; rows: React.ReactNode[][]; empty: string }) {
  if (!rows.length) return <p className="panel">{empty}</p>;
  return (
    <div className="table-wrap">
      <table>
        <thead><tr>{head.map((h, i) => <th key={i}>{h}</th>)}</tr></thead>
        <tbody>{rows.map((cells, i) => <tr key={i}>{cells.map((c, n) => <td key={n}>{c}</td>)}</tr>)}</tbody>
      </table>
    </div>
  );
}

// Workers ------------------------------------------------------------------------------------------

async function workerList(q: string, list: string) {
  return read<BoardWorker[]>("find_bocw_workers", { q, list });
}

/** S52 every worker of the office who holds a Board number. */
export async function BoardWorkers({ query }: ScreenProps) {
  const q = query.q ?? "";
  const [rows, { f, v, t, date, name, a, l }] = await Promise.all([workerList(q, "all"), context()]);
  return (
    <>
      <div className="toolbar"><SearchBox path={page("S52")} initial={q} label={t("search")} placeholder={l.searchWorker} button={t("search")} /></div>
      <Table empty={t("noRecords")} head={[f("bocw_number"), f("name"), f("phone"), f("trade"), f("aadhaar"), f("bocw_valid_until"), f("status"), ""]}
        rows={rows.map((w) => {
          const expired = !!w.bocw_valid_until && w.bocw_valid_until < new Date().toISOString().slice(0, 10);
          return [<span key="n" className="mono">{w.bocw_number}</span>, name(w), w.mobile ?? "—", choiceText(l, w.occupation), (w as BoardWorker & { aadhaar?: string }).aadhaar ?? "—",
            w.bocw_valid_until ? date(w.bocw_valid_until) : "—", <Chip key="s" value={expired ? "rejected" : "verified"} label={v(expired ? "bocw_expired" : "bocw_registered")} />,
            <Link key="e" href={page("S48", `?person=${w.id}&q=${encodeURIComponent(w.bocw_number)}`)}>{a.edit}</Link>];
        })} />
    </>
  );
}

/** S48 edit a worker's particulars, with remarks. */
export async function EditWorker({ query }: ScreenProps) {
  const q = query.q ?? "";
  const [rows, { f, t, name, a, l }] = await Promise.all([q ? workerList(q, "search") : Promise.resolve([] as BoardWorker[]), context()]);
  const chosen = rows.find((w) => w.id === query.person) ?? (rows.length === 1 ? rows[0] : undefined);
  return (
    <>
      <p className="muted">{a.editIntro}</p>
      <div className="toolbar"><SearchBox path={page("S48")} initial={q} label={t("search")} placeholder={l.searchWorker} button={t("search")} /></div>
      {q && !chosen && <Table empty={t("noRecords")} head={[f("bocw_number"), f("name"), f("phone"), ""]} rows={rows.map((w) => [w.bocw_number, name(w), w.mobile ?? "—", <Link key="o" href={page("S48", `?q=${encodeURIComponent(q)}&person=${w.id}`)}>{l.open}</Link>])} />}
      {chosen && (
        <ActionForm key={chosen.id} action="edit_bocw_worker" className="panel">
          <input type="hidden" name="person_id" value={chosen.id} />
          <div className="card-head"><h2>{name(chosen)}</h2><span className="mono">{chosen.bocw_number}</span></div>
          <div className="form-grid">
            <Field name="mobile" label={f("phone")} required inputMode="numeric" pattern="[6-9][0-9]{9}" maxLength={10} defaultValue={chosen.mobile ?? ""} />
            <Field name="occupation" label={f("trade")} required maxLength={80} defaultValue={chosen.occupation ?? ""} />
            <Field name="address" label={f("address")} required maxLength={300} wide defaultValue={(chosen as BoardWorker & { address?: string }).address ?? ""} />
            <Field name="remarks" label={f("remarks")} required minLength={5} maxLength={300} wide />
          </div>
          <button className="btn btn-main">{a.saveEdit}</button>
        </ActionForm>
      )}
    </>
  );
}

/** S49 the edits made, newest first. */
export async function EditApplications() {
  const [rows, { f, t, time, name, a }] = await Promise.all([read<Edit[]>("list_bocw_edits"), context()]);
  return (
    <>
      <div className="toolbar"><Link className="btn btn-main" href={page("S48")}>{a.editOne}</Link></div>
      <Table empty={t("noRecords")} head={[f("bocw_number"), f("name"), a.changes, f("remarks"), a.by, a.when]}
        rows={rows.map((e) => [<span key="n" className="mono">{e.bocw_number}</span>, name(e),
          <ul key="c" className="changes">{Object.entries(e.changes).map(([k, [from, to]]) => <li key={k}><strong>{f(k === "mobile" ? "phone" : k === "occupation" ? "trade" : k)}</strong>: <del>{from ?? "—"}</del> → {to}</li>)}</ul>,
          e.remarks, e.by_name ?? "—", time(e.at)])} />
    </>
  );
}

/** S50 add the Aadhaar number to a worker whose record has none. */
export async function AadhaarSeeding() {
  const [rows, { f, t, name, a }] = await Promise.all([workerList("", "unseeded"), context()]);
  return (
    <>
      <p className="muted">{a.seedIntro}</p>
      {rows.length === 0 ? <p className="panel">{a.seedNone}</p> : rows.slice(0, 20).map((w) => (
        <ActionForm key={w.id} action="seed_aadhaar" className="panel row-form">
          <input type="hidden" name="person_id" value={w.id} />
          <div><strong>{name(w)}</strong><br /><span className="mono muted">{w.bocw_number}</span> · <span className="muted">{w.mobile ?? "—"}</span></div>
          <Field name="aadhaar" id={`aadhaar-${w.id}`} label={f("aadhaar")} required inputMode="numeric" pattern="[0-9]{12}" maxLength={12} autoComplete="off" />
          <button className="btn btn-main">{a.seed}</button>
        </ActionForm>
      ))}
      {rows.length > 20 && <p className="muted">{t("search")}: {rows.length}</p>}
    </>
  );
}

/** S51 print the identity card again. */
export async function DuplicateCard({ query }: ScreenProps) {
  const q = query.q ?? "";
  const [list, { f, t, date, a, l }] = await Promise.all([read<ApplicationList>("list_bocw", { status: "approved", q }), context()]);
  return (
    <>
      <p className="muted">{a.cardIntro}</p>
      <div className="toolbar"><SearchBox path={page("S51")} initial={q} label={t("search")} placeholder={l.searchApplications} button={t("search")} /></div>
      <Table empty={a.cardNone} head={[f("bocw_number"), f("name"), f("phone"), f("bocw_valid_until"), ""]}
        rows={list.rows.map((x) => [<span key="n" className="mono">{x.reg_no}</span>, x.name, x.phone ?? "—", x.valid_until ? date(x.valid_until) : "—",
          <a key="p" className="btn btn-small" href={`/print/bocw-card?id=${x.id}`} target="_blank"><CreditCard aria-hidden="true" /> {a.printCard}</a>])} />
    </>
  );
}

// Reports and jurisdiction --------------------------------------------------------------------------

/** S53 enrolment by trade and by month. */
export async function EnrolmentReport() {
  const [r, { f, t, a, l }] = await Promise.all([read<EnrolReport>("bocw_report"), context()]);
  return (
    <>
      <h2>{a.byTrade}</h2>
      <Table empty={t("noRecords")} head={[f("trade"), a.total, a.valid, a.expired]} rows={r.trades.map((x) => [choiceText(l, x.label), x.total, x.valid, x.expired])} />
      <h2>{a.byMonth}</h2>
      <Table empty={t("noRecords")} head={[a.month, l.kind_new, l.kind_legacy, l.kind_renewal, l.countApproved]} rows={r.months.map((x) => [x.label, x.new, x.legacy, x.renewal, x.approved])} />
    </>
  );
}

/** S62 figures from the job side of the centre. */
export async function ChowkReportScreen() {
  const [r, { t, a }] = await Promise.all([read<ChowkReport>("chowk_report"), context()]);
  return (
    <>
      <Figures items={[[a.chowkWorkers, r.workers], [a.chowkEmployers, r.employers], [a.chowkJobs, r.open_jobs], [a.chowkOffers, r.offers], [a.chowkJoined, r.joined]]} />
      <Table empty={t("noRecords")} head={[a.jobRole, a.employer, a.location, a.positions, a.wage, a.state]}
        rows={r.jobs.map((j) => [j.job_role, j.employer ?? "—", j.location ?? "—", j.positions, j.wage ?? "—", <Chip key="s" value={j.status === "open" ? "active" : "linked"} label={j.status === "open" ? a.open : a.shut} />])} />
    </>
  );
}

/** S54 the mandals under this office. */
export async function Jurisdiction() {
  const [rows, { f, t, time, a, l }] = await Promise.all([read<Mandal[]>("list_jurisdiction"), context()]);
  return (
    <>
      <ActionForm action="add_jurisdiction" className="panel" reset>
        <div className="form-grid">
          <Select name="district" label={f("district")} required blank options={CHOICES.district.map((d) => [d, choiceText(l, d)])} />
          <Field name="mandal" label={f("mandal")} required maxLength={80} />
        </div>
        <button className="btn btn-main">{a.map}</button>
      </ActionForm>
      <Table empty={t("noRecords")} head={[f("district"), f("mandal"), a.by, a.when, ""]}
        rows={rows.map((j) => [choiceText(l, j.district), j.mandal, j.by_name ?? "—", time(j.at),
          <ActionForm key="r" action="remove_jurisdiction" className="inline"><input type="hidden" name="id" value={j.id} /><button className="btn btn-small">{a.removeMap}</button></ActionForm>])} />
    </>
  );
}

// Grievances -----------------------------------------------------------------------------------------

const TONE: Record<string, string> = { received: "pending", accepted: "received", admitted: "submitted", rejected: "rejected", forwarded: "review", closed: "closed" };

async function GrievanceTable({ rows, empty }: { rows: Grievance[]; empty: string }) {
  const { f, date, a } = await context();
  return <Table empty={empty} head={[a.grievanceId, f("worker_name"), f("establishment"), f("category"), f("amount"), f("status"), a.filed]}
    rows={rows.map((g) => [<Link key="r" className="mono" href={page("S55", `?id=${g.id}`)}>{g.ref}</Link>, <>{g.worker_name}<br /><span className="muted">{g.village}, {g.mandal}</span></>, g.establishment,
      <>{a[`cat_${g.category}`]}<br /><span className="muted">{a[`sub_${g.sub_category}`]}</span></>, g.amount ? `₹${g.amount}` : "—", <Chip key="s" value={TONE[g.status]} label={a[`g_${g.status}`]} />, date(g.created_at)])} />;
}

async function GrievanceDetail({ id }: { id: string }) {
  const [g, { f, date, time, t, a }] = await Promise.all([read<Grievance | null>("get_grievance", { id }), context()]);
  if (!g) return <p className="panel">{t("noRecords")}</p>;
  const done = (s: string) => g.events?.some((e) => e.action === s);
  const ended = ["closed", "rejected", "forwarded"].includes(g.status);
  const steps: Step[] = [
    { label: a.g_received, note: date(g.created_at), state: "done" },
    { label: g.status === "rejected" ? a.g_rejected : g.status === "forwarded" ? a.g_forwarded : a.g_accepted, state: ["rejected", "forwarded"].includes(g.status) ? "stopped" : done("accept") ? "done" : "now" },
    { label: a.proceedings, note: g.meeting_on ? date(g.meeting_on) : undefined, state: done("meeting") || done("admit") ? "done" : g.status === "accepted" ? "now" : "next" },
    { label: a.conciliation, note: g.conciliation_on ? date(g.conciliation_on) : undefined, state: g.status === "admitted" ? "now" : done("admit") ? "done" : "next" },
    { label: a.g_closed, state: g.status === "closed" ? "done" : "next" },
  ];
  const act = (action: string, title: string, extra: React.ReactNode, noteNeeded = true) => (
    <ActionForm key={action} action="act_grievance" className="decide" reset>
      <h2>{title}</h2>
      <input type="hidden" name="id" value={g.id} />
      <input type="hidden" name="action" value={action} />
      <div className="form-grid">{extra}<Field name="note" id={`note-${action}`} label={f("remarks")} required={noteNeeded} minLength={noteNeeded ? 5 : undefined} maxLength={500} wide /></div>
      <button className="btn btn-main">{title}</button>
    </ActionForm>
  );
  const when = (key: string) => <Field name="on_date" id={`on-${key}`} label={f("on_date")} type="date" required />;
  return (
    <>
      <p><Link href={page("S55")}>← {a.allGrievances}</Link></p>
      <section className="app-head">
        <div><h2>{g.worker_name}</h2><p>{a[`cat_${g.category}`]} · {a[`sub_${g.sub_category}`]}</p><p className="mono">{g.ref}</p></div>
        <div className="app-head-side"><Chip value={TONE[g.status]} label={a[`g_${g.status}`]} />{g.due_on && !ended && <span>{a.dueBy} {date(g.due_on)}</span>}</div>
      </section>
      <Progress label={a.proceedings} steps={steps} />
      <div className="app-layout">
        <div>
          <Sheet sections={[
            { title: a.workerPart, items: [[f("worker_name"), g.worker_name], [f("father_name"), g.father_name], [f("phone"), g.mobile], [f("village"), g.village], [f("mandal"), g.mandal], [f("district"), g.district], [f("uan"), g.uan]] },
            { title: a.estabPart, items: [[f("establishment"), g.establishment], [f("lin"), g.lin], [f("estab_mandal"), g.estab_mandal]] },
            { title: a.grievancePart, items: [[f("category"), a[`cat_${g.category}`]], [f("sub_category"), a[`sub_${g.sub_category}`]], [f("amount"), g.amount ? `₹${g.amount}` : null], [f("description"), g.description],
              ...(g.forwarded_to ? [[f("forward_to"), g.forwarded_to] as [string, string]] : []), ...(g.venue ? [[f("venue"), g.venue] as [string, string]] : [])] },
          ]} />
          <h2>{a.history}</h2>
          <ul className="panel rows">{g.events?.map((e) => <li key={e.id}><span><strong>{a[`act_${e.action}`]}</strong>{e.on_date && ` · ${date(e.on_date)}`}</span>{e.note && <span>{e.note}</span>}<span className="muted">{e.by_name} · {time(e.at)}</span></li>)}</ul>
        </div>
        <aside className="app-side stack-actions">
          {g.status === "received" && <>
            {act("accept", a.act_accept, null, false)}
            {act("forward", a.act_forward, <Field name="forward_to" label={f("forward_to")} required maxLength={120} wide />)}
            {act("reject", a.act_reject, null)}
          </>}
          {g.status === "accepted" && <>
            {act("meeting", a.act_meeting, when("meeting"))}
            {act("admit", a.act_admit, <>{when("admit")}<Field name="venue" label={f("venue")} required maxLength={160} /></>, false)}
            {act("close", a.act_close, null)}
          </>}
          {g.status === "admitted" && <>{act("conciliation", a.act_conciliation, when("conciliation"))}{act("close", a.act_close, null)}</>}
          {ended && <p className="panel">{a.ended}</p>}
        </aside>
      </div>
    </>
  );
}

/** S55 grievances received: the list, one grievance, or a new one entered at the office. */
export async function GrievancesReceived({ query }: ScreenProps) {
  if (query.id) return <GrievanceDetail id={query.id} />;
  const [all, { f, t, a, l }] = await Promise.all([read<Grievance[]>("list_grievances"), context()]);
  if (query.new) {
    return (
      <>
        <p><Link href={page("S55")}>← {a.allGrievances}</Link></p>
        <ActionForm action="file_grievance" className="panel">
          <h2>{a.workerPart}</h2>
          <div className="form-grid">
            <Field name="worker_name" label={f("worker_name")} required maxLength={120} />
            <Field name="father_name" label={f("father_name")} maxLength={120} />
            <Field name="mobile" label={f("phone")} required inputMode="numeric" pattern="[6-9][0-9]{9}" maxLength={10} />
            <Select name="district" label={f("district")} required blank options={CHOICES.district.map((d) => [d, choiceText(l, d)])} />
            <Field name="mandal" label={f("mandal")} required maxLength={80} />
            <Field name="village" label={f("village")} required maxLength={80} />
            <Field name="uan" label={f("uan")} maxLength={20} />
          </div>
          <h2>{a.estabPart}</h2>
          <div className="form-grid">
            <Field name="establishment" label={f("establishment")} required maxLength={160} />
            <Field name="lin" label={f("lin")} maxLength={20} />
            <Field name="estab_mandal" label={f("estab_mandal")} required maxLength={80} />
          </div>
          <h2>{a.grievancePart}</h2>
          <div className="form-grid">
            <Select name="category" label={f("category")} required blank options={Object.keys(CATEGORIES).map((c) => [c, a[`cat_${c}`]])} />
            <Select name="sub_category" label={f("sub_category")} required blank options={Object.entries(CATEGORIES).flatMap(([c, subs]) => subs.map((s) => [s, `${a[`cat_${c}`]}: ${a[`sub_${s}`]}`] as [string, string]))} />
            <Field name="amount" label={f("amount")} type="number" min={0} max={100000000} />
            <Field name="description" label={f("description")} required minLength={10} maxLength={1000} wide />
          </div>
          <button className="btn btn-main">{a.fileIt}</button>
        </ActionForm>
      </>
    );
  }
  return (
    <>
      <div className="toolbar"><Link className="btn btn-main" href={page("S55", "?new=1")}>{a.newGrievance}</Link></div>
      <GrievanceTable rows={all.filter((g) => g.status === "received")} empty={t("noRecords")} />
    </>
  );
}

const listOf = (statuses: string[]) => async function GrievanceList() {
  const [all, { t }] = await Promise.all([read<Grievance[]>("list_grievances"), context()]);
  return <GrievanceTable rows={all.filter((g) => statuses.includes(g.status))} empty={t("noRecords")} />;
};
export const GrievanceProceedings = listOf(["accepted"]);
export const Conciliation = listOf(["admitted"]);
export const GrievanceRejected = listOf(["rejected", "forwarded"]);
export const GrievanceClosed = listOf(["closed"]);

/** S60 counts by stage, with the conciliations past their limit. */
export async function GrievanceDashboard() {
  const [all, { a }] = await Promise.all([read<Grievance[]>("list_grievances"), context()]);
  const n = (s: string) => all.filter((g) => g.status === s).length;
  const today = new Date().toISOString().slice(0, 10);
  const late = all.filter((g) => g.status === "admitted" && g.due_on && g.due_on < today);
  return (
    <>
      <Figures items={[[a.total, all.length], [a.g_received, n("received"), true], [a.g_accepted, n("accepted")], [a.g_admitted, n("admitted")], [a.g_forwarded, n("forwarded")], [a.g_rejected, n("rejected")], [a.g_closed, n("closed")], [a.overLimit, late.length, true]]}
        hrefs={[page("S61"), page("S55"), page("S56"), page("S57"), page("S58"), page("S58"), page("S59")]} />
      <h2>{a.overLimit}</h2>
      <GrievanceTable rows={late} empty={a.noneLate} />
    </>
  );
}

/** S61 every grievance, and the numbers by category. */
export async function GrievanceReports() {
  const [all, { f, t, a }] = await Promise.all([read<Grievance[]>("list_grievances"), context()]);
  return (
    <>
      <Table empty={t("noRecords")} head={[f("category"), a.total, a.g_closed, a.pendingNow, f("amount")]}
        rows={Object.keys(CATEGORIES).map((c) => {
          const rows = all.filter((g) => g.category === c);
          const closed = rows.filter((g) => ["closed", "rejected"].includes(g.status)).length;
          return [a[`cat_${c}`], rows.length, rows.filter((g) => g.status === "closed").length, rows.length - closed, `₹${rows.reduce((s, g) => s + Number(g.amount ?? 0), 0)}`];
        })} />
      <h2>{a.allGrievances}</h2>
      <GrievanceTable rows={all} empty={t("noRecords")} />
    </>
  );
}
