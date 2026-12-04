// DEM-05 as separate modules over one set of records: S28 caseload, S13 dependent profile and assessment, S29 sessions
// and education plan, S30 referrals, S31 actions and outcomes, S43 scholarship tracking, S03 pending work.
// The database shows counselling records to the centre's counsellor only.
import { Printer } from "lucide-react";
import Link from "next/link";
import { getMessages } from "next-intl/server";
import { ActionForm } from "@/components/ActionForm";
import { DocumentCheck } from "@/components/DocumentCheck";
import { EditBox } from "@/components/EditBox";
import { OtpStep } from "@/components/OtpStep";
import { type Mentor, MentorPick } from "@/components/MentorPick";
import { PathwayFields } from "@/components/PathwayFields";
import { Reveal } from "@/components/Reveal";
import { SCHEME_KEYS } from "@/lib/schemes";
import { documentLinks } from "./documents-on-file";
import { EducationPick } from "@/components/EducationPick";
import { ProofFile } from "@/components/ProofFile";
import { read } from "@/lib/api";
import { slugFor } from "@/lib/pages";
import { Figures } from "./figures";
import type { Appointment, Case, CaseReferral, ClosureSummary, DependentHistory, ConfigVersion, CounsellingRequest, Dependent, ScreenProps } from "./types";
import { Chip, Field, Select, words } from "./ui";

const today = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(new Date());
const years = (dob: string | null) => (dob ? Math.floor((Date.now() - new Date(dob).getTime()) / (365.2425 * 86_400_000)) : null);
const to = (screen: string, query: Record<string, string> = {}) => `/${slugFor(screen)}${Object.keys(query).length ? `?${new URLSearchParams(query)}` : ""}`;
const PROVEN = ["offered", "admitted", "continuing", "completed", "sanctioned", "received"];
export const PATHWAYS = ["continuation", "vocational_technical", "higher", "residential", "competitive_digital"];
const CATEGORIES = ["re_entry", "continuation", "course_progress", "assistance", "other"];
const PAPERS = ["bocw_card", "ration_card", "income", "bonafide", "marks", "bank"];
const money = (kind: string) => kind === "scholarship";
const late = (c: Case) => c.milestones.filter((m) => m.status === "missed" || (m.status === "planned" && m.planned_on < today()));
const matches = (q: string, ...parts: (string | null | undefined)[]) => !q || parts.join(" ").toLowerCase().includes(q.toLowerCase());
/** Where a referral may go next. Scholarship and residential support are sanctioned and received; courses are offered and admitted. */
const next = (r: CaseReferral) => ({
  proposed: ["applied", "withdrawn"], applied: money(r.kind) ? ["sanctioned", "not_admitted", "withdrawn"] : ["offered", "admitted", "not_admitted", "withdrawn"],
  offered: ["admitted", "not_admitted", "withdrawn"], admitted: ["continuing", "completed", "withdrawn"], continuing: ["completed", "withdrawn"], sanctioned: ["received", "withdrawn"],
} as Record<string, string[]>)[r.status] ?? [];
const statusTone = (s: string) => (["completed", "admitted", "continuing", "received"].includes(s) ? "verified" : ["not_admitted", "withdrawn"].includes(s) ? "rejected" : "pending");
export const validationTone = (s: string) => (s === "validated" ? "verified" : s === "rejected" || s === "returned" ? "rejected" : "pending");

type Option = [value: string, text: string];

/** Search box and drop-down filters of a list page; the choices stay in the address. */
async function Filters({ screen, query, keep = {}, selects = [] }: { screen: string; query: ScreenProps["query"]; keep?: Record<string, string>; selects?: [name: string, label: string, options: Option[]][] }) {
  const { t } = await words();
  return (
    <form method="get" action={to(screen)} className="panel toolbar filters" key={JSON.stringify(query)}>
      {Object.entries(keep).map(([k, x]) => <input key={k} type="hidden" name={k} value={x} />)}
      <div className="field"><label htmlFor="find">{t("search")}</label><input id="find" name="find" className="input" defaultValue={query.find ?? ""} placeholder={t("findCase")} /></div>
      {selects.map(([name, label, options]) => <Select key={name} name={name} id={`f-${name}`} label={label} blank defaultValue={query[name]} options={options} />)}
      <button className="btn btn-main">{t("apply")}</button>
    </form>
  );
}

function Area({ name, id = name, label, required, defaultValue }: { name: string; id?: string; label: string; required?: boolean; defaultValue?: string | null }) {
  return (
    <div className="field wide">
      <label htmlFor={id}>{label}{required && <span aria-hidden="true" className="req"> *</span>}</label>
      <textarea id={id} name={name} required={required} minLength={required ? 5 : undefined} maxLength={1000} rows={3} className="input" defaultValue={defaultValue ?? ""} />
    </div>
  );
}

async function Facts({ rows, bare }: { rows: [string, React.ReactNode][]; bare?: boolean }) {
  return <dl className={bare ? "kv" : "panel kv"}>{rows.map(([k, x]) => <div key={k}><dt>{k}</dt><dd>{x || "—"}</dd></div>)}</dl>;
}

/** The top of a detail page: whose case this is, the way back, and the same case in the other modules. */
async function CaseHead({ c, screen }: { c: Case; screen: string }) {
  const { v, t } = await words();
  const links: [string, string][] = [["S28", to("S28", { id: c.id })], ["S13", to("S13", { case: c.id })], ["S29", to("S29", { id: c.id })], ["S30", to("S30", { id: c.id })], ["S31", to("S31", { id: c.id })]];
  return (
    <>
      <p><Link href={to(screen)}>← {t("backToList")}</Link></p>
      <div className="record-head">
        <div>
          <h2>{c.member_name}</h2>
          <p className="muted">{c.ref} · {c.member_ref} · {c.worker_ref} · {t("ageYears", { n: years(c.member_dob) ?? "—" })}</p>
          <p className="muted">{c.concern}</p>
        </div>
        <div className="head-side">
          <Chip value={c.status === "open" ? "open" : "closed"} label={v(`cstatus_${c.status}`)} />
          <a className="btn btn-small" href={`/print/la-09?id=${c.id}`} target="_blank"><Printer aria-hidden="true" />{t("printLa09")}</a>
        </div>
      </div>
      <nav className="record-tabs" aria-label={t("thisCase")}>
        {links.map(([code, href]) => <Link key={code} href={href} aria-current={code === screen ? "page" : undefined}>{t(`module_${code}`)}</Link>)}
      </nav>
    </>
  );
}

/** The case named in the address, or the message that it is not there. */
async function find(id: string) {
  const [cases, { t }] = await Promise.all([read<Case[]>("list_cases"), words()]);
  return { c: cases.find((x) => x.id === id), missing: <p className="panel">{t("notFound")}</p> };
}

async function CaseList({ cases, columns, empty }: { cases: Case[]; columns: [string, (c: Case) => React.ReactNode][]; empty?: string }) {
  const { f, t } = await words();
  if (!cases.length) return <p className="panel">{empty ?? t("noMatches")}</p>;
  return (
    <div className="table-wrap">
      <table>
        <thead><tr><th>{f("ref")}</th><th>{t("dependent")}</th>{columns.map(([label]) => <th key={label}>{label}</th>)}</tr></thead>
        <tbody>
          {cases.map((c) => (
            <tr key={c.id}>
              <td className="mono">{c.ref}</td>
              <td>{c.member_name}<br /><span className="muted mono">{c.member_ref} · {c.worker_ref}</span></td>
              {columns.map(([label, cell]) => <td key={label}>{cell(c)}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const search = (cases: Case[], q: string) => cases.filter((c) => matches(q, c.ref, c.member_name, c.member_ref, c.worker_ref, c.concern));
const openLink = (screen: string, query: Record<string, string>, text: string) => <Link className="btn btn-small btn-main" href={to(screen, query)}>{text}</Link>;

// S28 Dependent caseload ------------------------------------------------------------------------

/** What the officer reviews before raising a request. */
async function History({ member }: { member: string }) {
  const [h, { f, v, t, date }] = await Promise.all([read<DependentHistory>("dependent_history", { member_id: member }), words()]);
  return (
    <div className="history-box">
      <dl className="kv"><div><dt>{f("education")}</dt><dd>{h.education ?? "—"}</dd></div><div><dt>{f("dob")}</dt><dd>{date(h.dob)}</dd></div><div><dt>{f("relation")}</dt><dd>{v(h.relation)}</dd></div><div><dt>{f("needs")}</dt><dd>{h.needs ?? "—"}</dd></div></dl>
      <h4>{t("pastCounselling")}</h4>
      {h.cases.length === 0 ? <p className="muted">{t("noPastCounselling")}</p> : (
        <ul className="rows">{h.cases.map((c) => (
          <li key={c.ref}><span><strong className="mono">{c.ref}</strong> · {v(`cstatus_${c.status}`)}{c.outcome && ` · ${v(`caseout_${c.outcome}`)}`}<br />
            <span className="muted">{date(c.opened)} · {c.counsellor} · {c.education_stage ?? "—"} · {t("sessionsHeldN", { n: c.sessions })}</span>
            {c.referrals.map((r, i) => <span key={i} className="muted"><br />{r.programme} · {r.institution} · {v(`edref_${r.status}`)}</span>)}</span></li>
        ))}</ul>
      )}
    </div>
  );
}

async function NewRequest({ user, query }: ScreenProps) {
  const q = (query.q ?? "").trim();
  const counsellor = user.role === "counsellor";
  const [people, mentors, { f, v, t }] = await Promise.all([read<Dependent[]>("list_dependents", { q }), read<Mentor[]>("list_mentors"), words()]);
  const needs: [string, string][] = [...PATHWAYS.map((k) => [k, v(`pathway_${k}`)] as [string, string]), ["scholarship", v("edkind_scholarship")]];
  const pick = { need: t("counsellingNeed"), dateTime: t("dateTime"), choose: t("chooseMentor"), noMentor: t("noMentor"), booked: t("bookedN"), available: t("availableDay"), unavailable: t("unavailableDay"), kind_counsellor: v("mentor_counsellor"), kind_mentor: v("mentor_mentor"), x_scholarship: v("edkind_scholarship"), ...Object.fromEntries([1, 2, 3, 4, 5, 6, 7].map((n) => [`day${n}`, t(`day${n}`)])) };
  return (
    <>
      <div className="toolbar">
        <form method="get" className="search">
          {counsellor && <input type="hidden" name="view" value="new" />}
          <label htmlFor="q" className="sr-only">{t("search")}</label>
          <input id="q" name="q" defaultValue={q} placeholder={t("dependentHint")} className="input" />
          <button className="btn">{t("search")}</button>
        </form>
      </div>
      {people.length === 0 && <p className="panel">{t("noRecords")}</p>}
      <ul className="stack">
        {people.map((m) => {
          const age = years(m.dob);
          const minor = age !== null && age < 18;
          return (
            <li key={m.id} className="panel">
              <div className="card-head"><h3>{m.name} <span className="mono muted">{m.ref}</span></h3>{m.case_id && (counsellor ? openLink("S28", { id: m.case_id }, t("openCaseLink")) : <Chip value="open" label={t("requestOpen")} />)}</div>
              <p>{v(m.relation)} · {t("ageYears", { n: age ?? "—" })} · {f("education")}: {m.education ?? "—"} · {t("parentWorker")}: {m.worker_name} ({m.worker_ref})</p>
              <p><Link className="btn btn-small" href={to("S28", { ...(counsellor ? { view: "new" } : {}), q: m.ref, history: query.history === m.id ? "" : m.id })}>{t(query.history === m.id ? "hideHistory" : "viewHistory")}</Link></p>
              {query.history === m.id && <History member={m.id} />}
              {!m.case_id && (
                <Reveal label={t("requestCounselling")} open={!!q && people.length === 1} main>
                  <ActionForm action="request_counselling" className="step">
                    <input type="hidden" name="member_id" value={m.id} />
                    <div className="form-grid">
                      <Field name="concern" id={`concern-${m.id}`} label={t("concern")} required minLength={5} maxLength={300} wide />
                      <Field name="guardian_name" id={`gn-${m.id}`} label={f("guardian_name")} required={minor} maxLength={120} defaultValue={minor ? m.worker_name : ""} />
                      <Field name="guardian_relation" id={`gr-${m.id}`} label={f("guardian_relation")} required={minor} maxLength={80} />
                      <Field name="venue" id={`ve-${m.id}`} label={f("venue")} required maxLength={200} />
                      <Select name="mode" id={`mo-${m.id}`} label={f("mode")} required defaultValue="individual" options={["individual", "group"].map((k) => [k, v(`apptmode_${k}`)])} />
                    </div>
                    <MentorPick id={m.id} mentors={mentors} pathways={needs} min={`${today()}T00:00`} labels={pick} />
                    <div className="checks"><label><input type="checkbox" name="consent" value="true" /> {t("consentCounselling")}</label></div>
                    {m.mobile_last4 ? (
                      <OtpStep member={m.id} labels={{ mobile: t("otpMobile", { last: m.mobile_last4 }), send: t("sendOtp"), resend: t("resendOtp"), enter: t("enterOtp"), verify: t("verifyOtp"), verified: t("otpVerified"), filled: t("otpFilled"), wrong: t("otpWrong"), first: t("otpFirst") }}>
                        <button className="btn btn-main">{t("sendRequest")}</button>
                      </OtpStep>
                    ) : <p className="notice notice-error">{t("noMobile")}</p>}
                  </ActionForm>
                </Reveal>
              )}
            </li>
          );
        })}
      </ul>
    </>
  );
}

async function CaseOverview({ c }: { c: Case }) {
  const { v, t, date, time } = await words();
  const waiting = c.referrals.filter((r) => r.validation === "submitted").length;
  const cards: [string, string, string][] = [
    [t("module_S13"), c.interests ? t("assessedOn") : t("notAssessed"), to("S13", { case: c.id })],
    [t("module_S29"), `${t("sessionsHeldN", { n: c.appointments.filter((a) => a.status === "attended").length })} · ${c.planned_at ? t("planInPlace") : t("noPlanYet")}`, to("S29", { id: c.id })],
    [t("module_S30"), `${t("referralsN", { n: c.referrals.length })}${waiting ? ` · ${t("awaitingN", { n: waiting })}` : ""}`, to("S30", { id: c.id })],
    [t("module_S31"), `${t("actionsN", { done: c.milestones.filter((m) => m.status === "achieved").length, all: c.milestones.length })}${late(c).length ? ` · ${t("lateN", { n: late(c).length })}` : ""}`, to("S31", { id: c.id })],
  ];
  return (
    <>
      <CaseHead c={c} screen="S28" />
      <ul className="module-cards">{cards.map(([title, line, href]) => <li key={title}><Link href={href}><strong>{title}</strong><span>{line}</span></Link></li>)}</ul>
      {c.status === "closed" && <p className="notice notice-ok">{c.outcome && v(`caseout_${c.outcome}`)}: {c.outcome_note} ({date(c.closed_at)})</p>}
      <h3>{t("caseTimeline")}</h3>
      <ol className="panel timeline">{[...c.events].reverse().map((e) => <li key={e.id}><strong>{v(`event_counselling_${e.action}`)}</strong><span>{e.by_name}</span><span className="muted">{time(e.at)}</span></li>)}</ol>
    </>
  );
}

/** What the family record holds about the dependent. */
async function FamilyRecord({ h, documents, view }: { h: DependentHistory; documents: { key: string; label: string; href: string }[]; view?: boolean }) {
  const [{ f, v, t, date }, messages] = await Promise.all([words(), getMessages()]);
  const study = (messages as unknown as { study: Record<string, string> }).study;
  const rows: [string, string | null | undefined][] = [
    [f("relation"), v(h.relation)], [f("dob"), h.dob && date(h.dob)], [study.study_status, h.study.study_status && study[h.study.study_status]], [f("education"), h.education],
    [study.study_institution, h.study.study_institution], [study.study_type, h.study.study_type && study[h.study.study_type]], [study.study_place, h.study.study_place],
    [study.study_year, h.study.study_year], [study.study_medium, h.study.study_medium && study[h.study.study_medium]], [study.study_roll, h.study.study_roll], [f("occupation"), h.occupation], [f("needs"), h.needs]];
  return (
    <section className="panel family-record">
      <h2>{t("familyRecord")}</h2>
      <dl className="kv">{rows.filter(([, x]) => x).map(([label, x]) => <div key={label}><dt>{label}</dt><dd>{x}</dd></div>)}</dl>
      <p className={view ? "links" : "doc-chips"}>{documents.length ? documents.map((x) => (view ? <a key={x.key} href={x.href} target="_blank">{x.label}</a> : <span key={x.key} className="chip chip-ok">{x.label} · {t("proofUploaded")}</span>)) : <span className="muted">{t("documentsFromOfficer")}</span>}</p>
    </section>
  );
}

/** One request, as the officer who raised it follows it: the dependent, the appointment and the documents. */
async function RequestPage({ r }: { r: CounsellingRequest }) {
  const [h, documents, { f, v, t, time, date }] = await Promise.all([read<DependentHistory>("dependent_history", { member_id: r.member_id }), documentLinks(r.member_id), words()]);
  const passed = !!r.next_session && new Date(r.next_session).getTime() < Date.now();
  return (
    <>
      <p className="links"><Link href={to("S28")}>{t("backToRequests")}</Link></p>
      <div className="record-head"><div><h2>{r.member_name}</h2><p className="muted mono">{r.ref} · {r.member_ref} · {r.worker_ref}</p></div><Chip value={r.status === "open" ? "open" : "closed"} label={v(`cstatus_${r.status}`)} /></div>
      <FamilyRecord h={h} documents={documents} />
      <p className="links"><Link href={`/${slugFor("S12")}?id=${h.person_id}`}>{t("addOnHousehold")}</Link></p>
      <section className="panel">
        <h2>{t("appointmentTitle")}</h2>
        <dl className="kv">
          <div><dt>{f("mentor")}</dt><dd>{r.mentor ?? r.counsellor_name}</dd></div>
          <div><dt>{t("requestedOn")}</dt><dd>{date(r.opened_at)}</dd></div>
          <div><dt>{t("nextSession")}</dt><dd>{r.next_session ? `${time(r.next_session)} · ${r.venue}` : "—"}</dd></div>
          <div><dt>{t("attendance")}</dt><dd>{t("attendedMissed", { a: r.attended, m: r.missed })}</dd></div>
        </dl>
        {passed && <p className="notice">{t("attendanceDue")}</p>}
        {r.appointment_id && r.status === "open" && (
          <Reveal label={t("changeAppointment")}>
            <ActionForm action="desk_appointment" className="step">
              <input type="hidden" name="appointment_id" value={r.appointment_id} />
              <div className="form-grid">
                <Field name="starts_at" label={t("dateTime")} type="datetime-local" min={`${today()}T00:00`} />
                <Field name="venue" label={f("venue")} maxLength={200} defaultValue={r.venue ?? ""} />
                <Field name="reason" label={t("reason")} required minLength={5} maxLength={300} />
              </div>
              <div className="buttons"><button className="btn btn-main" name="action" value="reschedule">{t("reschedule")}</button><button className="btn btn-reject" name="action" value="cancel">{t("cancelAppointment")}</button></div>
            </ActionForm>
          </Reveal>
        )}
      </section>
    </>
  );
}

export async function Caseload(props: ScreenProps) {
  const { user, query } = props;
  const { f, v, t, time } = await words();
  if (user.role !== "counsellor") {
    const requests = await read<CounsellingRequest[]>("list_counselling_requests");
    const chosen = requests.find((r) => r.id === query.request);
    if (chosen) return <RequestPage r={chosen} />;
    return (
      <>
        <h2>{t("requestsRaised")}</h2>
        {requests.length === 0 ? <p className="panel">{t("noRecords")}</p> : (
          <div className="table-wrap">
            <table>
              <thead><tr><th>{f("ref")}</th><th>{t("dependent")}</th><th>{f("mentor")}</th><th>{t("nextSession")}</th><th>{f("status")}</th><th /></tr></thead>
              <tbody>{requests.map((r) => <tr key={r.id}><td className="mono">{r.ref}</td><td>{r.member_name}<br /><span className="muted mono">{r.member_ref} · {r.worker_ref}</span></td><td>{r.mentor ?? r.counsellor_name}</td><td>{r.next_session ? <>{time(r.next_session)}<br /><span className="muted">{r.venue}</span></> : "—"}</td><td><Chip value={r.status === "open" ? "open" : "closed"} label={v(`cstatus_${r.status}`)} /></td>
                <td><Link className="btn btn-small" href={to("S28", { request: r.id })}>{t("openRequest")}</Link></td></tr>)}</tbody>
            </table>
          </div>
        )}
        <h2>{t("newRequest")}</h2>
        <NewRequest {...props} />
      </>
    );
  }
  if (query.id) {
    const { c, missing } = await find(query.id);
    return c ? <CaseOverview c={c} /> : missing;
  }
  const adding = query.view === "new";
  const cases = await read<Case[]>("list_cases");
  const shown = search(cases, query.find ?? "").filter((c) => !query.status || c.status === query.status);
  return (
    <>
      <nav className="tabs">
        <Link href={to("S28")} aria-current={adding ? undefined : "page"}>{t("assignedCases")}</Link>
        <Link href={to("S28", { view: "new" })} aria-current={adding ? "page" : undefined}>{t("newRequest")}</Link>
      </nav>
      {adding ? <NewRequest {...props} /> : (
        <>
          <Filters screen="S28" query={query} selects={[["status", f("status"), [["open", v("cstatus_open")], ["closed", v("cstatus_closed")]]]]} />
          <CaseList cases={shown} columns={[
            [t("concern"), (c) => c.concern],
            [t("nextSession"), (c) => { const a = c.appointments.find((x) => x.status === "scheduled"); return a ? time(a.starts_at) : "—"; }],
            [t("module_S30"), (c) => c.referrals.length],
            [f("status"), (c) => <Chip value={c.status === "open" ? "open" : "closed"} label={v(`cstatus_${c.status}`)} />],
            ["", (c) => openLink("S28", { id: c.id }, t("openCaseLink"))],
          ]} />
        </>
      )}
    </>
  );
}

// S13 Profile and development: the dependent ------------------------------------------------------

export async function DependentProfiles({ query }: ScreenProps) {
  const { f, v, t } = await words();
  if (query.case) {
    const { c, missing } = await find(query.case);
    if (!c) return missing;
    const open = c.status === "open";
    const member = (await read<{ member_id: string } | null>("case_member", { case_id: c.id }))?.member_id;
    const [documents, history] = member ? await Promise.all([documentLinks(member), read<DependentHistory>("dependent_history", { member_id: member })]) : [[], null];
    const minor = (years(c.member_dob) ?? 99) < 18;
    return (
      <>
        <CaseHead c={c} screen="S13" />
        {history && <FamilyRecord h={history} documents={documents} view />}
        <EditBox key={`b-${c.id}-${c.intake_at}-${c.education_stage}-${c.aspirations}-${c.age_verified}`} title={t("backgroundTitle")} edit={t(c.intake_at ? "editDetails" : "recordIntake")} cancel={t("cancelEdit")} open={query.edit === "background"} locked={!open}
          view={c.intake_at ? <Facts bare rows={[[f("education_stage"), c.education_stage], [f("aspirations"), c.aspirations], [f("preferred_route"), c.preferred_route], [f("support_needs"), c.support_needs], [f("challenges"), c.challenges],
            [f("risk"), v(`risk_${c.risk ?? "none"}`)], [f("guardian_name"), c.guardian_name && `${c.guardian_name} (${c.guardian_relation ?? "—"})`], [f("age_verified"), t(c.age_verified ? "yes" : "no")]]} /> : <p className="muted">{t("notRecorded")}</p>}>
          <ActionForm action="save_case_intake">
            <input type="hidden" name="case_id" value={c.id} />
            <div className="form-grid">
              <EducationPick name="education_stage" label={f("education_stage")} defaultValue={c.education_stage ?? history?.education ?? ""} placeholder={t("educationHint")} none={t("educationOther")} />
              <Select name="risk" label={f("risk")} required defaultValue={c.risk ?? "none"} options={["none", "irregular", "dropout_risk", "dropped_out"].map((k) => [k, v(`risk_${k}`)])} />
              <Area name="aspirations" label={f("aspirations")} required defaultValue={c.aspirations} />
              <Field name="preferred_route" label={f("preferred_route")} required maxLength={200} defaultValue={c.preferred_route ?? ""} />
              <Field name="support_needs" label={f("support_needs")} maxLength={300} defaultValue={c.support_needs ?? ""} />
              <Field name="challenges" label={f("challenges")} maxLength={500} defaultValue={c.challenges ?? ""} wide />
              {minor && <Field name="guardian_name" label={f("guardian_name")} required maxLength={120} defaultValue={c.guardian_name ?? ""} />}
              {minor && <Field name="guardian_relation" label={f("guardian_relation")} required maxLength={80} defaultValue={c.guardian_relation ?? ""} />}
            </div>
            <DocumentCheck documents={documents} checked={c.age_verified} labels={{ title: t("documentsToCheck"), none: t("noDocuments"), uploaded: t("proofUploaded"), view: t("viewDocument"), viewed: t("viewedDocument"), confirm: f("age_verified"), openFirst: t("openFirst") }} />
            <button className="btn btn-main">{t("saveIntake")}</button>
          </ActionForm>
        </EditBox>
        <EditBox key={`a-${c.id}-${c.assessment}-${c.interests}-${c.pathway_options}`} title={t("assessmentTitle")} edit={t(c.assessment ? "editDetails" : "recordAssessment")} cancel={t("cancelEdit")} open={query.edit === "assessment"} locked={!open}
          view={c.assessment ? <Facts bare rows={[[f("assessment"), c.assessment], [f("interests"), c.interests], [f("career_aspirations"), c.career_aspirations], [f("challenges"), c.challenges], [f("financial_constraints"), c.financial_constraints], [f("support_needs"), c.support_needs], [f("preferred_route"), c.preferred_route], [f("pathway_options"), c.pathway_options], [f("education_goal"), c.education_goal], [f("vocational_goal"), c.vocational_goal]]} /> : <p className="muted">{t("notRecorded")}</p>}>
          <ActionForm action="save_assessment">
            <input type="hidden" name="case_id" value={c.id} />
            <div className="form-grid">
              <Area name="assessment" label={f("assessment")} required defaultValue={c.assessment} />
              <Field name="interests" label={f("interests")} required maxLength={300} defaultValue={c.interests ?? ""} />
              <Field name="career_aspirations" label={f("career_aspirations")} required maxLength={500} defaultValue={c.career_aspirations ?? c.aspirations ?? ""} />
              <Field name="challenges" label={f("challenges")} maxLength={500} defaultValue={c.challenges ?? ""} />
              <Field name="financial_constraints" label={f("financial_constraints")} maxLength={500} defaultValue={c.financial_constraints ?? ""} />
              <Field name="support_needs" label={f("support_needs")} maxLength={300} defaultValue={c.support_needs ?? ""} />
              <Field name="preferred_route" label={f("preferred_route")} maxLength={200} defaultValue={c.preferred_route ?? ""} />
              <Field name="pathway_options" label={f("pathway_options")} maxLength={500} defaultValue={c.pathway_options ?? ""} />
              <Field name="education_goal" label={f("education_goal")} maxLength={300} defaultValue={c.education_goal ?? ""} />
              <Field name="vocational_goal" label={f("vocational_goal")} maxLength={300} defaultValue={c.vocational_goal ?? ""} />
            </div>
            <button className="btn btn-main">{t("saveAssessment")}</button>
          </ActionForm>
        </EditBox>
      </>
    );
  }
  const cases = await read<Case[]>("list_cases");
  const shown = search(cases, query.find ?? "").filter((c) => !query.assessed || (query.assessed === "yes") === !!c.assessment);
  return (
    <>
      <Filters screen="S13" query={query} selects={[["assessed", t("assessmentTitle"), [["yes", t("assessedOn")], ["no", t("notAssessed")]]]]} />
      <CaseList cases={shown} columns={[
        [f("education_stage"), (c) => c.education_stage ?? "—"],
        [f("interests"), (c) => c.interests ?? "—"],
        [t("assessmentTitle"), (c) => <Chip value={c.assessment ? "verified" : "pending"} label={t(c.assessment ? "assessedOn" : "notAssessed")} />],
        ["", (c) => openLink("S13", { case: c.id }, t("openProfile"))],
      ]} />
    </>
  );
}

// S29 Sessions and education plan -----------------------------------------------------------------

async function Session({ c, a, open }: { c: Case; a: Appointment; open: boolean }) {
  const { f, v, t, date, time } = await words();
  return (
    <li className="panel">
      <div className="card-head">
        <h3>{time(a.starts_at)} · {a.venue}</h3>
        <Chip value={a.status === "scheduled" ? "pending" : a.status === "attended" ? "verified" : "rejected"} label={v(`appt_${a.status}`)} />
      </div>
      <p className="muted">{v(`apptmode_${a.mode ?? "individual"}`)} · {f("mentor")}: {a.mentor ?? "—"}</p>
      {a.discussed && <dl className="kv"><div><dt>{f("discussed")}</dt><dd>{a.discussed}</dd></div><div><dt>{f("advice")}</dt><dd>{a.advice}</dd></div><div><dt>{f("follow_up_on")}</dt><dd>{date(a.follow_up_on ?? null)}</dd></div></dl>}
      {open && (a.status === "scheduled" || a.status === "attended") && (
        <Reveal label={t(a.discussed ? "editSession" : "recordSession")} main>
          <ActionForm action="record_session" className="step" key={`${a.id}-${a.discussed}`}>
            <input type="hidden" name="appointment_id" value={a.id} />
            <input type="hidden" name="case_id" value={c.id} />
            <div className="form-grid">
              <Area name="discussed" id={`dis-${a.id}`} label={f("discussed")} required defaultValue={a.discussed} />
              <Area name="advice" id={`adv-${a.id}`} label={f("advice")} required defaultValue={a.advice} />
              <Field name="follow_up_on" id={`fol-${a.id}`} label={f("follow_up_on")} type="date" required defaultValue={a.follow_up_on ?? ""} />
              <Area name="confidential_note" id={`cn-${a.id}`} label={t("confidentialOptional")} />
            </div>
            <button className="btn btn-main">{t("saveSession")}</button>
          </ActionForm>
        </Reveal>
      )}
      {open && a.status === "scheduled" && (
        <Reveal label={t("reschedule")}>
          <ActionForm action="reschedule_appointment" className="step" key={a.starts_at}>
            <input type="hidden" name="appointment_id" value={a.id} />
            <div className="form-grid">
              <Field name="starts_at" id={`rs-${a.id}`} label={t("dateTime")} type="datetime-local" required min={`${today()}T00:00`} />
              <Field name="venue" id={`rv-${a.id}`} label={f("venue")} required defaultValue={a.venue} maxLength={200} />
            </div>
            <button className="btn">{t("reschedule")}</button>
          </ActionForm>
          <ActionForm action="set_appointment" className="inline">
            <input type="hidden" name="appointment_id" value={a.id} />
            <div className="buttons">{["missed", "cancelled"].map((x) => <button key={x} className="btn btn-small" name="status" value={x}>{v(`appt_${x}`)}</button>)}</div>
          </ActionForm>
        </Reveal>
      )}
    </li>
  );
}

export async function CounsellingPlan({ query, user }: ScreenProps) {
  const { f, v, t, date, time } = await words();
  if (!query.id) {
    const cases = await read<Case[]>("list_cases");
    const shown = search(cases, query.find ?? "").filter((c) => !query.need || (c.status === "open" && (
      query.need === "session" ? c.appointments.some((a) => a.status === "scheduled") : query.need === "plan" ? !c.planned_at : !!c.review_due && c.review_due <= today())));
    return (
      <>
        <Filters screen="S29" query={query} selects={[["need", t("pending"), [["session", t("need_session")], ["plan", t("need_plan")], ["review", t("need_review")]]]]} />
        <CaseList cases={shown} columns={[
          [t("sessions"), (c) => t("sessionsHeldN", { n: c.appointments.filter((a) => a.status === "attended").length })],
          [t("nextSession"), (c) => { const a = c.appointments.find((x) => x.status === "scheduled"); return a ? time(a.starts_at) : "—"; }],
          [t("educationPlan"), (c) => (c.planned_at ? c.career_plan : <Chip value="pending" label={t("noPlanYet")} />)],
          [f("review_due"), (c) => (c.review_due ? date(c.review_due) : "—")],
          ["", (c) => openLink("S29", { id: c.id }, t("openCaseLink"))],
        ]} />
      </>
    );
  }
  const { c, missing } = await find(query.id);
  if (!c) return missing;
  const open = c.status === "open";
  return (
    <>
      <CaseHead c={c} screen="S29" />
      <h3>{t("sessions")}</h3>
      {c.appointments.length === 0 ? <p className="panel">{t("noAppointments")}</p> : <ul className="stack">{c.appointments.map((a) => <Session key={a.id} c={c} a={a} open={open} />)}</ul>}
      {open && (
        <Reveal label={t("addAppointment")}>
          <ActionForm action="add_appointment" key={`appt-${c.appointments.length}`} reset>
            <input type="hidden" name="case_id" value={c.id} />
            <div className="form-grid">
              <Field name="starts_at" label={t("dateTime")} type="datetime-local" required min={`${today()}T00:00`} />
              <Field name="venue" label={f("venue")} required minLength={3} maxLength={200} />
              <Select name="mode" label={f("mode")} required defaultValue="individual" options={["individual", "group"].map((k) => [k, v(`apptmode_${k}`)])} />
              <Field name="mentor" label={f("mentor")} required maxLength={120} defaultValue={c.counsellor_name ?? user.nameEn} />
            </div>
            <button className="btn">{t("addAppointment")}</button>
          </ActionForm>
        </Reveal>
      )}

      {c.review_due && open && c.review_due < today() && <p className="notice notice-error" role="alert">{t("reviewOverdue", { date: date(c.review_due) })}</p>}
      <EditBox key={`p-${c.id}-${c.career_plan}-${c.learner_choice}-${c.review_due}`} title={t("educationPlan")} edit={t(c.planned_at ? "editDetails" : "createPlan")} cancel={t("cancelEdit")} open={query.edit === "plan"} locked={!open}
        view={c.planned_at ? <><Facts bare rows={[[f("iecp_pathway"), c.iecp_pathway && v(`pathway_${c.iecp_pathway}`)], [f("iecp_institution"), c.iecp_institution], [f("iecp_course"), c.iecp_course], [f("iecp_assistance"), c.iecp_assistance], [f("iecp_responsible"), c.iecp_responsible], [f("target_date"), c.target_date && date(c.target_date)], [f("career_plan"), c.career_plan], [f("learner_choice"), c.learner_choice], [f("follow_up_officer"), c.follow_up_officer],
          [f("guardian_ack_by"), c.guardian_ack_by && `${c.guardian_ack_by} · ${date(c.guardian_ack_on)}`], [f("review_due"), c.review_due && date(c.review_due)], [t("lastReview"), c.reviewed_at && `${date(c.reviewed_at)} · ${c.review_note}`]]} />
          <h4>{t("planMilestones")}</h4>
          <ul className="rows">{c.milestones.map((m) => <li key={m.id}><span>{m.title}</span><span className="muted">{m.responsible ?? "—"} · {date(m.planned_on)} · {v(`mile_${m.status}`)}</span></li>)}</ul>
          <p><Link className="btn btn-small" href={to("S31", { id: c.id })}>{t("manageMilestones")}</Link></p></> : <p className="muted">{t("noPlanYet")}</p>}>
        <ActionForm action="save_education_plan">
          <input type="hidden" name="case_id" value={c.id} />
          <div className="form-grid">
            <Select name="iecp_pathway" label={f("iecp_pathway")} required blank defaultValue={c.iecp_pathway ?? ""} options={PATHWAYS.map((k) => [k, v(`pathway_${k}`)])} />
            <Field name="iecp_institution" label={f("iecp_institution")} required maxLength={200} defaultValue={c.iecp_institution ?? ""} />
            <Field name="iecp_course" label={f("iecp_course")} required maxLength={200} defaultValue={c.iecp_course ?? ""} />
            <Field name="iecp_assistance" label={f("iecp_assistance")} maxLength={500} defaultValue={c.iecp_assistance ?? c.financial_constraints ?? ""} />
            <Field name="iecp_responsible" label={f("iecp_responsible")} required maxLength={200} defaultValue={c.iecp_responsible ?? c.counsellor_name ?? ""} />
            <Field name="target_date" label={f("target_date")} type="date" required min={today()} defaultValue={c.target_date ?? ""} />
            <Area name="career_plan" label={f("career_plan")} required defaultValue={c.career_plan} />
            <Field name="learner_choice" label={f("learner_choice")} required maxLength={300} defaultValue={c.learner_choice ?? ""} />
            <Field name="follow_up_officer" label={f("follow_up_officer")} required maxLength={120} defaultValue={c.follow_up_officer ?? c.counsellor_name ?? ""} />
            <Field name="review_due" label={f("review_due")} type="date" required min={today()} defaultValue={c.review_due && c.review_due >= today() ? c.review_due : ""} />
            <Field name="guardian_ack_by" label={f("guardian_ack_by")} required maxLength={120} defaultValue={c.guardian_ack_by ?? c.guardian_name ?? c.member_name} />
            <Field name="guardian_ack_on" label={f("guardian_ack_on")} type="date" required max={today()} defaultValue={c.guardian_ack_on ?? today()} />
          </div>
          <button className="btn btn-main">{t("savePlan")}</button>
        </ActionForm>
      </EditBox>
      {open && c.planned_at && (
        <Reveal label={t("reviewPlan")}>
          <ActionForm action="review_case_plan" key={`review-${c.reviewed_at}`} reset>
            <input type="hidden" name="case_id" value={c.id} />
            <div className="form-grid">
              <Field name="review_note" label={f("review_note")} required minLength={5} maxLength={500} wide />
              <Field name="review_due" id="next-review" label={f("review_due")} type="date" required min={today()} />
            </div>
            <button className="btn">{t("recordReview")}</button>
          </ActionForm>
        </Reveal>
      )}

      <section className="private">
        <h3>{t("restrictedNotes")}</h3>
        <p className="muted">{t("restrictedHelp")}</p>
        {c.notes.length > 0 && <ul className="panel rows">{c.notes.map((n) => <li key={n.id} className="event"><span>{n.note}</span><span className="muted">{n.by_name} · {time(n.at)}</span></li>)}</ul>}
        {open && (
          <ActionForm action="add_case_note" className="panel" key={`note-${c.notes.length}`} reset>
            <input type="hidden" name="case_id" value={c.id} />
            <div className="form-grid"><Area name="note" label={t("newNote")} required /></div>
            <button className="btn">{t("addNote")}</button>
          </ActionForm>
        )}
      </section>
    </>
  );
}

// S30 Referrals -----------------------------------------------------------------------------------

const allReferrals = (cases: Case[]) => cases.flatMap((c) => c.referrals.map((r) => ({ c, r })));

async function ReferralDetail({ c, r }: { c: Case; r: CaseReferral }) {
  const { f, v, t, date } = await words();
  const open = c.status === "open";
  const waiting = r.validation === "submitted";
  const canSubmit = open && PROVEN.includes(r.status) && (r.validation === "none" || r.validation === "returned");
  return (
    <>
      <CaseHead c={c} screen="S30" />
      <section className="panel">
        <div className="card-head">
          <h3><span className="kpi">{r.pathway ? v(`pathway_${r.pathway}`) : v(`edkind_${r.kind}`)}</span> {r.programme} · {r.institution}</h3>
          <span className="head-side-row"><Chip value={statusTone(r.status)} label={v(`edref_${r.status}`)} />{r.validation !== "none" && <Chip value={validationTone(r.validation)} label={v(`validation_${r.validation}`)} />}</span>
        </div>
        <dl className="kv">
          {([[t("linkedIecp"), c.iecp_course && `${c.iecp_course} · ${c.iecp_institution ?? ""}`], ...Object.entries(r.details ?? {}).map(([k, x]) => [f(k), x]), [t("referralReason"), r.reason], [f("scheme"), r.scheme], [f("institution_verified_on"), r.institution_verified_on && date(r.institution_verified_on)], [f("deadline"), r.deadline && date(r.deadline)],
            [f("applied_on"), r.applied_on && date(r.applied_on)], [f("application_ref"), r.application_ref], [f("sanctioned_on"), r.sanctioned_on && date(r.sanctioned_on)], [f("received_on"), r.received_on && date(r.received_on)], [f("receipt_ref"), r.receipt_ref],
            [f("evidence"), r.evidence], [t("supervisorRemarks"), r.verify_note], [t("validatedShort"), r.verified_at && `${r.verified_by} · ${date(r.verified_at)}`]] as [string, string | null][]).filter(([, x]) => x).map(([k, x]) => <div key={k}><dt>{k}</dt><dd>{x}</dd></div>)}
        </dl>
        {r.has_file && <p><a className="btn btn-small" href={`/outcome-files/${r.id}`} target="_blank">{t("viewProof")}</a></p>}
        {waiting && <p className="notice">{t("awaitingValidation")}</p>}
        {r.validation === "returned" && <p className="notice notice-error" role="alert">{t("returnedForCorrection")} {r.verify_note}</p>}
      </section>
      {r.kind === "scholarship" && (
        <EditBox key={`s-${r.id}-${r.eligibility}-${r.documents_received.join()}`} title={t("eligibilityTitle")} edit={t(r.eligibility === "unchecked" ? "checkEligibility" : "editDetails")} cancel={t("cancelEdit")} locked={!open || waiting} open={r.eligibility === "unchecked"}
          view={<Facts bare rows={[[t("eligibility"), v(`eligibility_${r.eligibility}`)], [f("eligibility_note"), r.eligibility_note], [t("documentsRequired"), r.documents_needed.map((d) => `${v(`paper_${d}`)}${r.documents_received.includes(d) ? " ✓" : ""}`).join(", ")],
            [f("application_ref"), r.application_ref], [t("decision"), r.decision_on && `${v(`edref_${r.status === "not_admitted" ? "not_admitted" : "sanctioned"}`)} · ${date(r.decision_on)} · ${r.decision_note ?? ""}`]]} />}>
          <ActionForm action="save_scholarship">
            <input type="hidden" name="referral_id" value={r.id} />
            <div className="form-grid">
              <Select name="eligibility" label={t("eligibility")} required blank defaultValue={r.eligibility === "unchecked" ? "" : r.eligibility} options={["eligible", "not_eligible"].map((k) => [k, v(`eligibility_${k}`)])} />
              <Field name="eligibility_note" label={f("eligibility_note")} required minLength={5} maxLength={300} defaultValue={r.eligibility_note ?? ""} />
              <Field name="application_ref" label={f("application_ref")} maxLength={80} defaultValue={r.application_ref ?? ""} />
            </div>
            <fieldset className="checks column"><legend>{t("documentsRequired")}</legend>{PAPERS.map((d) => <label key={d}><input type="checkbox" name="documents_needed" value={d} defaultChecked={r.documents_needed.includes(d)} /> {v(`paper_${d}`)}</label>)}</fieldset>
            <fieldset className="checks column"><legend>{t("documentsReceivedList")}</legend>{PAPERS.map((d) => <label key={d}><input type="checkbox" name="documents_received" value={d} defaultChecked={r.documents_received.includes(d)} /> {v(`paper_${d}`)}</label>)}</fieldset>
            <button className="btn btn-main">{t("saveEligibility")}</button>
          </ActionForm>
        </EditBox>
      )}
      {open && !waiting && r.validation !== "validated" && <p className="next-hint">{t(canSubmit ? "hint_submit" : `hint_${r.status}`)}</p>}
      {open && !waiting && next(r).length > 0 && (
        <ActionForm action="update_case_referral" className="panel" key={`stage-${r.status}`}>
          <div className="card-head"><h3>{t("updateStage")}</h3></div>
          <input type="hidden" name="referral_id" value={r.id} />
          <div className="form-grid">
            {r.status === "proposed" && <Field name="application_ref" label={f("application_ref")} maxLength={80} />}
            {r.status !== "proposed" && <Field name="evidence" label={t("supportingEvidence")} maxLength={150} />}
            {r.status === "sanctioned" && <Field name="receipt_ref" label={f("receipt_ref")} maxLength={80} />}
          </div>
          {r.status !== "proposed" && <ProofFile label={t("uploadProof")} done={t("proofUploaded")} failed={t("proofTooLarge")} />}
          <p className="muted">{t("moveTo")}</p>
          <div className="buttons">{next(r).map((s) => <button key={s} className={s === "withdrawn" || s === "not_admitted" ? "btn btn-small" : "btn btn-small btn-main"} name="status" value={s}>{v(`edref_${s}`)}</button>)}</div>
        </ActionForm>
      )}
      {canSubmit && (
        <ActionForm action="submit_outcome" className="panel" key={`submit-${r.status}-${r.validation}`}>
          <div className="card-head"><h3>{t("submitTitle")}</h3></div>
          <input type="hidden" name="referral_id" value={r.id} />
          <div className="form-grid"><Field name="evidence" id="submit-evidence" label={f("evidence")} required maxLength={150} defaultValue={r.evidence ?? ""} wide /></div>
          <ProofFile label={t(r.has_file ? "replaceProof" : "uploadProof")} done={t("proofUploaded")} failed={t("proofTooLarge")} />
          <button className="btn btn-main">{t("submitOutcome")}</button>
        </ActionForm>
      )}
    </>
  );
}

export async function CaseReferrals({ query }: ScreenProps) {
  const [cases, { f, v, t, date }] = await Promise.all([read<Case[]>("list_cases"), words()]);
  if (query.ref) {
    const found = allReferrals(cases).find((x) => x.r.id === query.ref);
    return found ? <ReferralDetail c={found.c} r={found.r} /> : <p className="panel">{t("notFound")}</p>;
  }
  const only = cases.find((c) => c.id === query.id);
  const shown = allReferrals(only ? [only] : cases).filter(({ c, r }) => matches(query.find ?? "", c.ref, c.member_name, c.member_ref, r.programme, r.institution, r.scheme)
    && (!query.kind || r.kind === query.kind) && (!query.status || r.status === query.status) && (!query.validation || r.validation === query.validation));
  const kinds = ["education", "vocational", "scholarship", "residential", "apprenticeship"];
  const targets = (only ? [only] : cases).filter((c) => c.status === "open");
  const minor = !!only && (years(only.member_dob) ?? 99) < 18;
  const ui = (k: string) => t(k);
  const pathLabels = { pathway: t("pathwayType"), institution: f("institution"), programme: f("programme"), scheme: t("scholarshipScheme"), authority: t("awardingAuthority"), assistance: t("assistanceSought"),
    ...Object.fromEntries(["x_school", "x_class", "x_re_entry_on", "x_trade", "x_duration", "x_admission_cycle", "x_entrance_exam", "x_hostel", "x_stay_from", "x_distance", "x_exam", "x_platform", "x_exam_on"].map((k) => [k, f(k)])) };
  return (
    <>
      {only && <CaseHead c={only} screen="S30" />}
      <Filters screen="S30" query={query} keep={only ? { id: only.id } : {}} selects={[
        ["kind", t("type"), kinds.map((k) => [k, v(`edkind_${k}`)])],
        ["status", t("stageNow"), ["proposed", "applied", "offered", "admitted", "continuing", "completed", "sanctioned", "received", "not_admitted", "withdrawn"].map((k) => [k, v(`edref_${k}`)])],
        ["validation", t("validationStatus"), ["none", "submitted", "validated", "returned", "rejected"].map((k) => [k, v(`validation_${k}`)])]]} />
      {shown.length === 0 ? <p className="panel">{t("noMatches")}</p> : (
        <div className="table-wrap">
          <table>
            <thead><tr><th>{f("ref")}</th><th>{t("dependent")}</th><th>{t("type")}</th><th>{f("programme")}</th><th>{t("stageNow")}</th><th>{t("validationStatus")}</th><th>{f("deadline")}</th><th /></tr></thead>
            <tbody>{shown.map(({ c, r }) => (
              <tr key={r.id}>
                <td className="mono">{c.ref}</td><td>{c.member_name}<br /><span className="muted mono">{c.member_ref}</span></td><td>{r.pathway ? v(`pathway_${r.pathway}`) : v(`edkind_${r.kind}`)}</td><td>{r.programme}<br /><span className="muted">{r.institution}</span></td>
                <td><Chip value={statusTone(r.status)} label={v(`edref_${r.status}`)} /></td>
                <td>{r.validation === "none" ? "—" : <Chip value={validationTone(r.validation)} label={v(`validation_${r.validation}`)} />}</td>
                <td>{r.deadline ? date(r.deadline) : "—"}</td>
                <td>{openLink("S30", { ref: r.id }, t("openReferral"))}</td>
              </tr>
            ))}</tbody>
          </table>
        </div>
      )}
      {targets.length > 0 && (
        <Reveal label={t("newCaseReferral")} open={query.new === "1"}>
          {only && (only.iecp_course ? <p className="next-hint">{t("linkedPlan", { pathway: v(`pathway_${only.iecp_pathway}`), course: only.iecp_course })}</p> : <p className="notice">{t("noPlanForReferral")} <Link href={to("S29", { id: only.id, edit: "plan" })}>{t("createPlan")}</Link></p>)}
          <ActionForm action="add_case_referral" key={`add-${allReferrals(cases).length}`} reset>
            {minor && <p className="muted">{t("minorRule")}</p>}
            <div className="form-grid">
              <Select name="case_id" label={t("counsellingCase")} required blank defaultValue={only?.id} options={targets.map((c) => [c.id, `${c.ref} · ${c.member_name}${c.iecp_course ? ` · ${c.iecp_course}` : ""}`])} />
              <PathwayFields initial={only?.iecp_pathway} schemes={SCHEME_KEYS.map((k) => ui(`scheme_${k}_name`))} labels={pathLabels}
                options={[...PATHWAYS.map((k) => [k, v(`pathway_${k}`)] as [string, string]), ["scholarship", v("edkind_scholarship")], ...(minor ? [] : [["apprenticeship", v("edkind_apprenticeship")] as [string, string]])]} />
              <Field name="institution_verified_on" label={f("institution_verified_on")} type="date" max={today()} defaultValue={today()} />
              <Field name="deadline" label={f("deadline")} type="date" min={today()} />
              <Field name="reason" label={t("referralReason")} required minLength={5} maxLength={300} wide />
            </div>
            <button className="btn btn-main">{t("addCaseReferral")}</button>
          </ActionForm>
        </Reveal>
      )}
    </>
  );
}

// S31 Agreed actions, follow-up and outcome --------------------------------------------------------

export async function Milestones({ query, user }: ScreenProps) {
  const { f, v, t, date } = await words();
  if (!query.id) {
    const cases = await read<Case[]>("list_cases");
    const shown = search(cases, query.find ?? "").filter((c) => !query.state || (query.state === "closed" ? c.status === "closed" : c.status === "open" && (query.state === "open" || late(c).length > 0)));
    return (
      <>
        <Filters screen="S31" query={query} selects={[["state", f("status"), [["late", t("state_late")], ["open", v("cstatus_open")], ["closed", v("cstatus_closed")]]]]} />
        <CaseList cases={shown} columns={[
          [t("achievedMilestones"), (c) => `${c.milestones.filter((m) => m.status === "achieved").length} / ${c.milestones.length}`],
          [t("pastPlannedDate"), (c) => (late(c).length ? <Chip value="rejected" label={t("lateN", { n: late(c).length })} /> : "—")],
          [t("nextMilestone"), (c) => { const m = c.milestones.find((x) => x.status !== "achieved"); return m ? <>{m.title}<br /><span className="muted">{date(m.follow_up ?? m.planned_on)}</span></> : "—"; }],
          [t("outcome"), (c) => (c.outcome ? v(`caseout_${c.outcome}`) : <Chip value="open" label={v("cstatus_open")} />)],
          ["", (c) => openLink("S31", { id: c.id }, t("openCaseLink"))],
        ]} />
      </>
    );
  }
  const { c, missing } = await find(query.id);
  if (!c) return missing;
  const config = await read<ConfigVersion[]>("list_config");
  const open = c.status === "open";
  const template = config.find((x) => x.key === "milestone" && x.status === "active")?.value.steps ?? [];
  const overdue = late(c).length;
  return (
    <>
      <CaseHead c={c} screen="S31" />
      {overdue > 0 && open && <p className="notice notice-error" role="alert">{t("deadlineMissed", { n: overdue })}</p>}
      <Figures items={[[t("plannedMilestones"), c.milestones.length], [t("achievedMilestones"), c.milestones.filter((m) => m.status === "achieved").length], [t("pastPlannedDate"), overdue, true]]} />
      <ul className="stack">
        {c.milestones.map((m) => (
          <li key={m.id} className="panel">
            <div className="card-head"><h3>{m.title}</h3><Chip value={m.status === "achieved" ? "verified" : m.status === "missed" ? "rejected" : "pending"} label={v(`mile_${m.status}`)} /></div>
            <dl className="kv">
              <div><dt>{f("institution")}</dt><dd>{m.institution ?? "—"}</dd></div>
              <div><dt>{f("responsible")}</dt><dd>{m.responsible ?? "—"}</dd></div>
              <div><dt>{t("dueDate")}</dt><dd>{date(m.follow_up ?? m.planned_on)}</dd></div>
              <div><dt>{f("acknowledged_by")}</dt><dd>{m.acknowledged_by ?? "—"}</dd></div>
              <div><dt>{t("actionKind")}</dt><dd>{v(`category_${m.category}`)}{!m.mandatory && ` · ${t("optionalAction")}`}</dd></div>
              <div><dt>{f("review_on")}</dt><dd>{date(m.review_on)}</dd></div>
              {m.original_on && <div><dt>{t("originalDate")}</dt><dd>{date(m.original_on)}</dd></div>}
              {m.note && <div><dt>{t("actualOutcome")}</dt><dd>{m.note}{m.achieved_on && ` · ${date(m.achieved_on)}`}</dd></div>}
              {m.evidence && <div><dt>{f("evidence")}</dt><dd>{m.evidence}</dd></div>}
              {m.next_action && <div><dt>{f("next_step")}</dt><dd>{m.next_action}</dd></div>}
            </dl>
            {m.history.length > 0 && <ul className="rows">{m.history.map((h, n) => <li key={n}><span>{date(h.from)} → {date(h.to)} · {h.reason}</span><span className="muted">{h.by} · {date(h.at)}</span></li>)}</ul>}
            {open && m.status !== "achieved" && (
              <Reveal label={t("rescheduleAction")}>
                <ActionForm action="reschedule_milestone" className="step" key={m.planned_on}>
                  <input type="hidden" name="milestone_id" value={m.id} />
                  <div className="form-grid">
                    <Field name="planned_on" id={`np-${m.id}`} label={t("newDate")} type="date" required min={today()} />
                    <Field name="review_on" id={`nr-${m.id}`} label={f("review_on")} type="date" required min={today()} />
                    <Field name="reason" id={`ns-${m.id}`} label={t("reason")} required minLength={5} maxLength={300} />
                  </div>
                  <button className="btn">{t("rescheduleAction")}</button>
                </ActionForm>
              </Reveal>
            )}
            {open && m.status !== "achieved" && (
              <Reveal label={t("recordProgress")} main>
                <ActionForm action="record_milestone" className="step" key={`${m.status}-${m.follow_up}`}>
                  <input type="hidden" name="milestone_id" value={m.id} />
                  <div className="form-grid">
                    <Field name="note" id={`mn-${m.id}`} label={t("actualOutcome")} required minLength={5} maxLength={300} wide />
                    <Field name="evidence" id={`me-${m.id}`} label={f("evidence")} maxLength={300} />
                    <Field name="next_action" id={`mx-${m.id}`} label={f("next_step")} maxLength={300} />
                    <Field name="achieved_on" id={`on-${m.id}`} label={t("achievedDate")} type="date" max={today()} defaultValue={today()} />
                    <Field name="follow_up" id={`fu-${m.id}`} label={t("followUpIfMissed")} type="date" min={today()} />
                  </div>
                  <div className="buttons">
                    <button className="btn btn-main" name="status" value="achieved">{t("markAchieved")}</button>
                    <button className="btn" name="status" value="missed">{t("markMissed")}</button>
                  </div>
                </ActionForm>
              </Reveal>
            )}
          </li>
        ))}
      </ul>
      {open && (
        <Reveal label={t("addAction")}>
          <ActionForm action="add_milestone" key={`m-${c.milestones.length}`} reset>
            <input type="hidden" name="case_id" value={c.id} />
            <div className="form-grid">
              {/* The Administrator's milestone names are offered; another may be typed. */}
              <Field name="title" label={t("agreedAction")} required minLength={3} maxLength={150} list="milestone-names" autoComplete="off" placeholder={t("pickOrType")} />
              <Field name="institution" label={f("institution")} maxLength={200} />
              <Field name="responsible" label={f("responsible")} required maxLength={120} defaultValue={c.follow_up_officer ?? user.nameEn} />
              <Field name="planned_on" label={t("dueDate")} type="date" required min={today()} />
              <Field name="review_on" label={f("review_on")} type="date" required min={today()} />
              <Select name="category" label={t("actionKind")} required defaultValue="course_progress" options={CATEGORIES.map((k) => [k, v(`category_${k}`)])} />
              <Field name="acknowledged_by" label={f("acknowledged_by")} maxLength={120} defaultValue={c.guardian_ack_by ?? ""} />
            </div>
            <div className="checks"><label><input type="checkbox" name="optional" value="true" /> {t("optionalAction")}</label></div>
            <datalist id="milestone-names">{template.map((x) => <option key={x} value={x} />)}</datalist>
            <button className="btn btn-main">{t("addAction")}</button>
          </ActionForm>
        </Reveal>
      )}
      <h3>{t("outcomeAssessment")}</h3>
      {open ? <Closure c={c} /> : <p className="notice notice-ok">{c.outcome && v(`caseout_${c.outcome}`)}: {c.outcome_note} ({date(c.closed_at)})</p>}
    </>
  );
}

/** What is still open, shown before the counsellor continues, completes or terminates the case. */
export async function Closure({ c, own = true }: { c: Pick<Case, "id" | "planned_at">; own?: boolean }) {
  const [x, { v, t }] = await Promise.all([read<ClosureSummary>("closure_summary", { case_id: c.id }), words()]);
  const blocked = x.mandatory > 0 || x.unverified.length > 0 || !c.planned_at;
  const followup = (s: string) => { const [kind, on] = s.split(":"); return `${t(kind === "review" ? "reviewWord" : "sessionWord")} ${on}`; };
  const group = (title: string, items: string[]) => <div className={items.length ? "warn" : "ok"}><strong>{title}</strong><span>{items.length}</span>{items.length > 0 && <ul>{items.map((s, n) => <li key={n}>{s}</li>)}</ul>}</div>;
  return (
    <>
      <section className="panel closure">
        {group(t("pendingReferrals"), x.referrals)}{group(t("outstandingMilestones"), x.milestones)}{group(t("unverifiedOutcomes"), x.unverified)}{group(t("unresolvedFollowups"), x.followups.map(followup))}
      </section>
      <p className="muted">{t("closureHelp")}</p>
      {own && <p><Link className="btn" href={to("S28", { id: c.id })}>{t("continueCase")}</Link></p>}
      <Reveal label={t("completePlan")} main>
        {blocked ? <p className="notice notice-error">{t(c.planned_at ? "cannotComplete" : "needPlanToComplete")}</p> : (
          <ActionForm action="close_case" className="panel">
            <input type="hidden" name="case_id" value={c.id} />
            <div className="form-grid">
              <Select name="outcome" label={t("outcome")} required blank options={["goal_achieved", "continuing_education", "in_training"].map((k) => [k, v(`caseout_${k}`)])} />
              <Field name="note" id="outcome-note" label={t("outcomeEvidence")} required minLength={5} maxLength={300} wide />
            </div>
            <button className="btn btn-main">{t("completePlan")}</button>
          </ActionForm>
        )}
      </Reveal>
      <Reveal label={t("terminateCase")}>
        {x.awaiting > 0 ? <p className="notice notice-error">{t("cannotTerminate")}</p> : (
          <ActionForm action="close_case" className="panel">
            <input type="hidden" name="case_id" value={c.id} />
            <input type="hidden" name="outcome" value="discontinued" />
            <p className="muted">{t("terminateHelp")}</p>
            <div className="form-grid"><Field name="note" id="stop-note" label={t("terminationReason")} required minLength={5} maxLength={300} wide /></div>
            <button className="btn btn-reject">{t("terminateCase")}</button>
          </ActionForm>
        )}
      </Reveal>
    </>
  );
}

// S43 Scholarship and support, with the Board's schemes below ----------------------------------------

export async function ScholarshipTracker({ query }: ScreenProps) {
  const [cases, { f, v, t, date }] = await Promise.all([read<Case[]>("list_cases"), words()]);
  const shown = allReferrals(cases).filter(({ c, r }) => money(r.kind) && matches(query.find ?? "", c.ref, c.member_name, c.member_ref, r.programme, r.scheme));
  const on = (x: string | null) => (x ? date(x) : "—");
  return (
    <>
      <h2>{t("scholarshipTitle")}</h2>
      <Filters screen="S43" query={query} />
      {shown.length === 0 ? <p className="panel">{t("noScholarships")}</p> : (
        <div className="table-wrap">
          <table>
            <thead><tr><th>{t("dependent")}</th><th>{f("scheme")}</th><th>{t("eligibility")}</th><th>{f("applied_on")}</th><th>{f("sanctioned_on")}</th><th>{f("received_on")}</th><th>{t("validationStatus")}</th><th /></tr></thead>
            <tbody>{shown.map(({ c, r }) => (
              <tr key={r.id}>
                <td>{c.member_name}<br /><span className="muted mono">{c.ref}</span></td><td>{r.scheme ?? r.programme}<br /><span className="muted">{v(`edref_${r.status}`)}</span></td>
                <td>{v(`eligibility_${r.eligibility}`)}<br /><span className="muted">{r.documents_received.length} / {r.documents_needed.length}</span></td>
                <td>{on(r.applied_on)}<br /><span className="muted mono">{r.application_ref}</span></td><td>{on(r.sanctioned_on)}</td><td>{on(r.received_on)}<br /><span className="muted mono">{r.receipt_ref}</span></td>
                <td>{r.validation === "none" ? "—" : <Chip value={validationTone(r.validation)} label={v(`validation_${r.validation}`)} />}</td>
                <td>{openLink("S30", { ref: r.id }, t("openReferral"))}</td>
              </tr>
            ))}</tbody>
          </table>
        </div>
      )}
      <p className="links"><Link className="btn" href={to("S30", { new: "1" })}>{t("newCaseReferral")}</Link></p>
      <h2>{t("boardSchemes")}</h2>
    </>
  );
}

// S03 What is waiting, with the page where it is done ------------------------------------------------

type Task = { key: string; kind: string; c: Case; what: string; due: string | null; href: string };

function tasks(cases: Case[]): Task[] {
  const now = today();
  return cases.filter((c) => c.status === "open").flatMap((c) => {
    const list: Task[] = [];
    const add = (kind: string, what: string, due: string | null, href: string, key = "") => list.push({ key: `${c.id}-${kind}-${key}`, kind, c, what, due, href });
    if (!c.intake_at) add("intake", c.concern, null, to("S13", { case: c.id, edit: "background" }));
    if (!c.assessment) add("assessment", c.concern, null, to("S13", { case: c.id, edit: "assessment" }));
    if (!c.planned_at) add("plan", c.concern, null, to("S29", { id: c.id, edit: "plan" }));
    for (const a of c.appointments.filter((x) => x.status === "scheduled")) add("session", a.venue, a.starts_at.slice(0, 10), to("S29", { id: c.id }), a.id);
    if (c.review_due && c.review_due <= now) add("review", c.career_plan ?? "", c.review_due, to("S29", { id: c.id }));
    for (const r of c.referrals) {
      const what = `${r.programme} · ${r.institution}`;
      if (r.validation === "returned") add("returned", `${what}: ${r.verify_note ?? ""}`, null, to("S30", { ref: r.id }), r.id);
      else if (r.validation === "none" && PROVEN.includes(r.status)) add("submit", what, null, to("S30", { ref: r.id }), r.id);
      else if (r.status === "proposed" || r.status === "applied") add("referral", what, r.deadline, to("S30", { ref: r.id }), r.id);
    }
    for (const m of c.milestones.filter((x) => x.status !== "achieved" && (x.follow_up ?? x.planned_on) <= now || x.status === "missed")) add("action", m.title, m.follow_up ?? m.planned_on, to("S31", { id: c.id }), m.id);
    if (c.milestones.every((m) => m.status === "achieved")) add("closure", c.concern, null, to("S31", { id: c.id }));
    return list;
  }).sort((a, b) => (a.due ?? "9999").localeCompare(b.due ?? "9999"));
}

export async function CounsellorWork({ query }: ScreenProps) {
  const [cases, { f, t, date }] = await Promise.all([read<Case[]>("list_cases"), words()]);
  const all = tasks(cases);
  const kinds = [...new Set(all.map((x) => x.kind))];
  const shown = all.filter((x) => (!query.task || x.kind === query.task) && matches(query.find ?? "", x.c.ref, x.c.member_name, x.c.member_ref, x.what));
  return (
    <>
      <h2>{t("pendingWork", { n: all.length })}</h2>
      <Filters screen="S03" query={query} selects={[["task", t("type"), kinds.map((k) => [k, t(`task_${k}`)])]]} />
      {shown.length === 0 ? <p className="panel">{t("noMatches")}</p> : (
        <div className="table-wrap">
          <table>
            <thead><tr><th>{t("pending")}</th><th>{t("dependent")}</th><th>{t("details")}</th><th>{t("dueDate")}</th><th /></tr></thead>
            <tbody>{shown.map((x) => (
              <tr key={x.key}>
                <td><strong>{t(`task_${x.kind}`)}</strong></td><td>{x.c.member_name}<br /><span className="muted mono">{x.c.ref}</span></td><td>{x.what}</td>
                <td>{x.due ? <>{date(x.due)}{x.due < today() && <><br /><Chip value="rejected" label={f("overdue")} /></>}</> : "—"}</td>
                <td><Link className="btn btn-small btn-main" href={x.href}>{t("openCaseLink")}</Link></td>
              </tr>
            ))}</tbody>
          </table>
        </div>
      )}
    </>
  );
}

export async function CounsellorHome() {
  const [cases, { t }] = await Promise.all([read<Case[]>("list_cases"), words()]);
  const open = cases.filter((c) => c.status === "open");
  const referrals = allReferrals(cases);
  return (
    <>
      <Figures items={[[t("openCases"), open.length], [t("pendingTasks"), tasks(cases).length, true], [t("milestonesDue"), open.flatMap(late).length, true],
        [t("awaitingValidationN"), referrals.filter((x) => x.r.validation === "submitted").length], [t("closedCases"), cases.length - open.length]]}
        hrefs={[to("S28", { status: "open" }), to("S03"), to("S31", { state: "late" }), to("S30", { validation: "submitted" }), to("S28", { status: "closed" })]} />
      <CounsellorWork user={null as never} query={{}} />
    </>
  );
}
