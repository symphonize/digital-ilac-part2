// DEM-05: S28 dependent caseload, S29 plan, notes and appointments, S30 referral, S31 milestones and outcome.
// The database shows these records to the centre's counsellor only.
import Link from "next/link";
import { ActionForm } from "@/components/ActionForm";
import { RecordPicker } from "@/components/RecordPicker";
import { read } from "@/lib/api";
import { slugFor } from "@/lib/pages";
import { Figures } from "./figures";
import type { Case, Dependent, ScreenProps } from "./types";
import { Chip, Field, Select, words } from "./ui";

const today = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(new Date());
const age = (dob: string | null) => (dob ? Math.floor((Date.now() - new Date(dob).getTime()) / (365.2425 * 86_400_000)) : "—");
const NEXT: Record<string, string[]> = { proposed: ["applied", "withdrawn"], applied: ["admitted", "not_admitted", "withdrawn"], admitted: ["completed", "withdrawn"] };
const nextDue = (c: Case) => c.milestones.find((m) => m.status !== "achieved");

function Area({ name, id = name, label, required, defaultValue }: { name: string; id?: string; label: string; required?: boolean; defaultValue?: string | null }) {
  return (
    <div className="field wide">
      <label htmlFor={id}>{label}{required && <span aria-hidden="true" className="req"> *</span>}</label>
      <textarea id={id} name={name} required={required} minLength={required ? 5 : undefined} maxLength={1000} rows={3} className="input" defaultValue={defaultValue ?? ""} />
    </div>
  );
}

async function CaseTable({ cases }: { cases: Case[] }) {
  const { f, v, t, date } = await words();
  if (!cases.length) return <p className="panel">{t("noCases")}</p>;
  return (
    <div className="table-wrap">
      <table>
        <thead><tr><th>{f("ref")}</th><th>{t("dependent")}</th><th>{t("concern")}</th><th>{t("nextMilestone")}</th><th>{f("status")}</th></tr></thead>
        <tbody>
          {cases.map((c) => {
            const next = nextDue(c);
            return (
              <tr key={c.id}>
                <td className="mono"><Link href={`/${slugFor("S29")}?id=${c.id}`}>{c.ref}</Link></td>
                <td>{c.member_name}<br /><span className="muted mono">{c.member_ref} · {c.worker_ref}</span></td>
                <td>{c.concern}</td>
                <td>{c.status === "open" && next ? <>{next.title}<br /><span className="muted">{date(next.follow_up ?? next.planned_on)}</span></> : "—"}</td>
                <td><Chip value={c.status === "open" ? "open" : "closed"} label={v(`cstatus_${c.status}`)} /></td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export async function Caseload({ query }: ScreenProps) {
  const q = query.q ?? "";
  const [people, cases, { f, v, t }] = await Promise.all([read<Dependent[]>("list_dependents", { q }), read<Case[]>("list_cases"), words()]);
  return (
    <>
      <h2>{t("assignedCases")}</h2>
      <CaseTable cases={cases} />
      <h2>{t("householdDependents")}</h2>
      <div className="toolbar">
        <form method="get" className="search">
          <label htmlFor="q" className="sr-only">{t("search")}</label>
          <input id="q" name="q" defaultValue={q} placeholder={t("dependentHint")} className="input" />
          <button className="btn">{t("search")}</button>
        </form>
      </div>
      {people.length === 0 && <p className="panel">{t("noRecords")}</p>}
      <ul className="stack">
        {people.map((m) => (
          <li key={m.id} className="panel">
            <div className="card-head"><h3>{m.name} <span className="mono muted">{m.ref}</span></h3>{m.case_id && <Link className="btn btn-small" href={`/${slugFor("S29")}?id=${m.case_id}`}>{t("openCaseLink")}</Link>}</div>
            <p>{v(m.relation)} · {t("ageYears", { n: age(m.dob) })} · {f("education")}: {m.education ?? "—"} · {t("parentWorker")}: {m.worker_name} ({m.worker_ref})</p>
            {m.needs && <p className="muted">{f("needs")}: {m.needs}</p>}
            {!m.case_id && (
              <ActionForm action="open_case" className="step">
                <input type="hidden" name="member_id" value={m.id} />
                <div className="form-grid"><Field name="concern" id={`concern-${m.id}`} label={t("concern")} required minLength={5} maxLength={300} wide /></div>
                <div className="checks"><label><input type="checkbox" name="consent" value="true" /> {t("consentCounselling")}</label></div>
                <button className="btn">{t("startCase")}</button>
              </ActionForm>
            )}
          </li>
        ))}
      </ul>
    </>
  );
}

/** The case chosen in the address (or the first open one) with the picker and links between its pages. */
async function chosen(query: ScreenProps["query"], screen: string) {
  const [cases, { v, t }] = await Promise.all([read<Case[]>("list_cases"), words()]);
  const current = cases.find((c) => c.id === query.id) ?? (query.id ? undefined : cases[0]);
  const head = (
    <>
      {cases.length > 0 && <RecordPicker path={`/${slugFor(screen)}`} selected={current?.id ?? ""} label={t("counsellingCase")} blank={t("chooseCase")}
        options={cases.map((c) => ({ id: c.id, text: `${c.ref} · ${c.member_name} · ${v(`cstatus_${c.status}`)}` }))} />}
      {!current && <p className="panel">{t(query.id ? "notFound" : "noCases")} <Link href={`/${slugFor("S28")}`}>{t("openCaseload")}</Link></p>}
      {current && (
        <div className="record-head">
          <div><h2>{current.member_name}</h2><p className="muted">{current.ref} · {current.member_ref} · {current.concern}</p></div>
          <Chip value={current.status === "open" ? "open" : "closed"} label={v(`cstatus_${current.status}`)} />
          <nav className="links">{(["S29", "S30", "S31"] as const).filter((s) => s !== screen).map((s) => <Link key={s} href={`/${slugFor(s)}?id=${current.id}`}>{t(`link_${s}`)}</Link>)}</nav>
        </div>
      )}
    </>
  );
  return { current, head };
}

export async function CounsellingPlan({ query }: ScreenProps) {
  const { current: c, head } = await chosen(query, "S29");
  const { f, v, t, date, time } = await words();
  if (!c) return head;
  const open = c.status === "open";
  const fields = ["assessment", "interests", "education_goal", "vocational_goal", "career_plan"] as const;
  return (
    <>
      {head}
      {open ? (
        <ActionForm action="save_case_plan" className="panel" key={`plan-${c.id}`}>
          <div className="card-head"><h2>{t("planTitle")}</h2></div>
          <input type="hidden" name="case_id" value={c.id} />
          <div className="form-grid">
            <Area name="assessment" label={f("assessment")} required defaultValue={c.assessment} />
            <Field name="interests" label={f("interests")} maxLength={300} defaultValue={c.interests ?? ""} wide />
            <Field name="education_goal" label={f("education_goal")} maxLength={300} defaultValue={c.education_goal ?? ""} wide />
            <Field name="vocational_goal" label={f("vocational_goal")} maxLength={300} defaultValue={c.vocational_goal ?? ""} wide />
            <Area name="career_plan" label={f("career_plan")} required defaultValue={c.career_plan} />
          </div>
          <button className="btn btn-main">{t("savePlan")}</button>
        </ActionForm>
      ) : (
        <section className="panel"><dl className="kv">{fields.map((k) => <div key={k}><dt>{f(k)}</dt><dd>{c[k] ?? "—"}</dd></div>)}</dl></section>
      )}

      <h2>{t("restrictedNotes")}</h2>
      <p className="notice">{t("restrictedHelp")}</p>
      {c.notes.length > 0 && <ul className="panel rows">{c.notes.map((n) => <li key={n.id} className="event"><span>{n.note}</span><span className="muted">{n.by_name} · {time(n.at)}</span></li>)}</ul>}
      {open && (
        <ActionForm action="add_case_note" className="panel" key={`note-${c.id}`} reset>
          <input type="hidden" name="case_id" value={c.id} />
          <div className="form-grid"><Area name="note" label={t("newNote")} required /></div>
          <button className="btn">{t("addNote")}</button>
        </ActionForm>
      )}

      <h2>{t("appointments")}</h2>
      {c.appointments.length === 0 ? <p className="panel">{t("noAppointments")}</p> : (
        <ul className="panel rows">
          {c.appointments.map((a) => (
            <li key={a.id}>
              <span>{time(a.starts_at)} · {a.venue}</span><Chip value={a.status === "scheduled" ? "pending" : a.status === "attended" ? "verified" : "rejected"} label={v(`appt_${a.status}`)} />
              {a.status === "scheduled" && (
                <ActionForm action="set_appointment" className="inline">
                  <input type="hidden" name="appointment_id" value={a.id} />
                  <div className="buttons">{["attended", "missed", "cancelled"].map((s) => <button key={s} className="btn btn-small" name="status" value={s}>{v(`appt_${s}`)}</button>)}</div>
                </ActionForm>
              )}
            </li>
          ))}
        </ul>
      )}
      {open && (
        <ActionForm action="add_appointment" className="panel" key={`appt-${c.id}`} reset>
          <input type="hidden" name="case_id" value={c.id} />
          <p className="muted">{t("appointmentHelp")}</p>
          <div className="form-grid">
            <Field name="starts_at" label={t("dateTime")} type="datetime-local" required min={`${today()}T00:00`} />
            <Field name="venue" label={f("venue")} required minLength={3} maxLength={200} />
          </div>
          <button className="btn">{t("addAppointment")}</button>
        </ActionForm>
      )}
      {c.planned_at && <p className="muted">{t("planRecorded", { date: date(c.planned_at) })}</p>}
    </>
  );
}

export async function CaseReferrals({ query }: ScreenProps) {
  const { current: c, head } = await chosen(query, "S30");
  const { f, v, t, date } = await words();
  if (!c) return head;
  const open = c.status === "open";
  return (
    <>
      {head}
      {c.referrals.length === 0 && <p className="panel">{t("noCaseReferrals")}</p>}
      <ul className="stack">
        {c.referrals.map((r) => (
          <li key={r.id} className="panel">
            <div className="card-head"><h3>{r.programme} · {r.institution}</h3><Chip value={r.status === "completed" || r.status === "admitted" ? "verified" : r.status === "not_admitted" || r.status === "withdrawn" ? "rejected" : "pending"} label={v(`edref_${r.status}`)} /></div>
            <p>{v(`edkind_${r.kind}`)} · {r.reason}</p>
            <p className="muted">{date(r.created_at)}{r.evidence && ` · ${f("evidence")}: ${r.evidence}`}</p>
            {open && NEXT[r.status] && (
              <ActionForm action="update_case_referral" className="step" key={r.status}>
                <input type="hidden" name="referral_id" value={r.id} />
                <div className="form-grid"><Field name="evidence" id={`ev-${r.id}`} label={t("supportingEvidence")} maxLength={150} /></div>
                <div className="buttons">{NEXT[r.status].map((s) => <button key={s} className="btn btn-small" name="status" value={s}>{v(`edref_${s}`)}</button>)}</div>
              </ActionForm>
            )}
          </li>
        ))}
      </ul>
      {open && (
        <ActionForm action="add_case_referral" className="panel" key={`add-${c.id}`} reset>
          <div className="card-head"><h2>{t("newCaseReferral")}</h2></div>
          <input type="hidden" name="case_id" value={c.id} />
          <div className="form-grid">
            <Select name="kind" label={t("type")} required options={["education", "vocational"].map((k) => [k, v(`edkind_${k}`)])} />
            <Field name="institution" label={f("institution")} required minLength={3} maxLength={150} />
            <Field name="programme" label={f("programme")} required minLength={2} maxLength={150} />
            <Field name="reason" label={t("referralReason")} required minLength={5} maxLength={300} wide />
          </div>
          <button className="btn btn-main">{t("addCaseReferral")}</button>
        </ActionForm>
      )}
    </>
  );
}

export async function Milestones({ query }: ScreenProps) {
  const { current: c, head } = await chosen(query, "S31");
  const { f, v, t, date, time } = await words();
  if (!c) return head;
  const open = c.status === "open";
  const achieved = c.milestones.filter((m) => m.status === "achieved").length;
  const late = c.milestones.filter((m) => m.status !== "achieved" && m.planned_on < today()).length;
  return (
    <>
      {head}
      <Figures items={[[t("plannedMilestones"), c.milestones.length], [t("achievedMilestones"), achieved], [t("pastPlannedDate"), late, true]]} />
      <p className="muted">{t("templateUsed", { version: c.template_version })}</p>
      <ul className="stack">
        {c.milestones.map((m) => (
          <li key={m.id} className="panel">
            <div className="card-head"><h3>{m.position}. {m.title}</h3><Chip value={m.status === "achieved" ? "verified" : m.status === "missed" ? "rejected" : "pending"} label={v(`mile_${m.status}`)} /></div>
            <p>{t("plannedOn", { date: date(m.planned_on) })}{m.achieved_on && ` · ${t("achievedOn", { date: date(m.achieved_on) })}`}{m.follow_up && ` · ${f("follow_up")}: ${date(m.follow_up)}`}</p>
            {m.note && <p className="muted">{m.note}</p>}
            {open && m.status !== "achieved" && (
              <ActionForm action="record_milestone" className="step" key={`${m.status}-${m.follow_up}`}>
                <input type="hidden" name="milestone_id" value={m.id} />
                <div className="form-grid">
                  <Field name="achieved_on" id={`on-${m.id}`} label={t("achievedDate")} type="date" max={today()} defaultValue={today()} />
                  <Field name="follow_up" id={`fu-${m.id}`} label={t("followUpIfMissed")} type="date" min={today()} />
                  <Field name="note" id={`mn-${m.id}`} label={f("notes")} required minLength={5} maxLength={300} wide />
                </div>
                <div className="buttons">
                  <button className="btn btn-main" name="status" value="achieved">{t("markAchieved")}</button>
                  <button className="btn" name="status" value="missed">{t("markMissed")}</button>
                </div>
              </ActionForm>
            )}
          </li>
        ))}
      </ul>
      {open ? (
        <div className="split">
          <ActionForm action="add_milestone" className="panel" key={`m-${c.id}`} reset>
            <div className="card-head"><h2>{t("addMilestone")}</h2></div>
            <input type="hidden" name="case_id" value={c.id} />
            <div className="form-grid">
              <Field name="title" label={t("milestone")} required minLength={3} maxLength={150} />
              <Field name="planned_on" label={t("plannedDate")} type="date" required min={today()} />
            </div>
            <button className="btn">{t("addMilestone")}</button>
          </ActionForm>
          <ActionForm action="close_case" className="panel" key={`c-${c.id}`}>
            <div className="card-head"><h2>{t("recordOutcome")}</h2></div>
            <input type="hidden" name="case_id" value={c.id} />
            <div className="form-grid">
              <Select name="outcome" label={t("outcome")} required blank options={["goal_achieved", "continuing_education", "in_training", "discontinued"].map((k) => [k, v(`caseout_${k}`)])} />
              <Field name="note" id="outcome-note" label={t("outcomeEvidence")} required minLength={5} maxLength={300} wide />
            </div>
            <button className="btn btn-main">{t("closeCase")}</button>
          </ActionForm>
        </div>
      ) : <p className="notice notice-ok">{c.outcome && v(`caseout_${c.outcome}`)}: {c.outcome_note} ({date(c.closed_at)})</p>}
      <h2>{t("caseTimeline")}</h2>
      <ol className="panel timeline">{c.events.map((e) => <li key={e.id}><strong>{v(`event_counselling_${e.action}`)}</strong><span>{e.by_name}</span><span className="muted">{time(e.at)}</span></li>)}</ol>
    </>
  );
}

export async function CounsellorHome() {
  const [cases, { t }] = await Promise.all([read<Case[]>("list_cases"), words()]);
  const open = cases.filter((c) => c.status === "open");
  const due = open.flatMap((c) => c.milestones).filter((m) => m.status !== "achieved" && (m.follow_up ?? m.planned_on) <= today()).length;
  const upcoming = open.flatMap((c) => c.appointments).filter((a) => a.status === "scheduled").length;
  return (
    <>
      <Figures items={[[t("openCases"), open.length], [t("plansPending"), open.filter((c) => !c.planned_at).length, true], [t("milestonesDue"), due, true], [t("upcomingAppointments"), upcoming], [t("closedCases"), cases.length - open.length]]} hrefs={[`/${slugFor("S28")}`, `/${slugFor("S28")}`, `/${slugFor("S28")}`, `/${slugFor("S28")}`, `/${slugFor("S28")}`]} />
      <h2>{t("assignedCases")}</h2>
      <CaseTable cases={open} />
    </>
  );
}
