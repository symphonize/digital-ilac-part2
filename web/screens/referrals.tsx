// DEM-03: S19 referral and timeline, S20 registry, S21 manual route, S22 closure and escalation,
// S34 district monitoring, S36 department inbox, S40 the worker's requests.
import Link from "next/link";
import { ActionForm } from "@/components/ActionForm";
import { RecordPicker } from "@/components/RecordPicker";
import { read } from "@/lib/api";
import { slugFor } from "@/lib/pages";
import { bocwState } from "@/lib/bocw";
import { canOpen, type Role } from "@/lib/roles";
import { DEPARTMENTS_FOR, SERVICE_KEYS } from "@/lib/schemes";
import type { PersonRow, Record360, Referral, ScreenProps, ServiceRequest } from "./types";
import { Finder } from "./finder";
import { Chip, Field, Select, words } from "./ui";

export const DEPARTMENTS = ["labour", "education", "health", "civil_supplies", "skill"];
/** A stored service key as words; text typed by someone is shown as it was typed. */
const serviceName = (scheme: string, t: (k: string) => string) => ((SERVICE_KEYS as readonly string[]).includes(scheme) ? t(`scheme_${scheme}_name`) : scheme);
const open = (r: Referral) => r.status !== "closed";
const awaiting = (r: Referral) => r.status === "submitted" || r.status === "acknowledged";

/** Status and the service clock in words. */
export async function Clock({ r }: { r: Referral }) {
  const { v, t, date } = await words();
  const note = r.status === "returned" ? t("clockPaused", { n: r.days_left })
    : r.overdue ? t("overdueBy", { n: Math.max(1, -r.days_left) })
    : awaiting(r) ? t("daysLeft", { n: r.days_left }) : null;
  return (
    <>
      <Chip value={r.status} label={v(`ref_${r.status}`)} />
      {r.overdue && <Chip value="rejected" label={t("overdue")} />}
      {r.escalated_at && open(r) && <Chip value="review" label={t("escalated")} />}
      <span className="muted block">{t("dueOn", { date: date(r.due_at) })}{note ? ` · ${note}` : ""}</span>
    </>
  );
}

export async function ReferralTable({ referrals, role, empty }: { referrals: Referral[]; role: Role; empty: string }) {
  const { f, v } = await words();
  if (!referrals.length) return <p className="panel">{empty}</p>;
  const link = canOpen(role, "S19");
  return (
    <div className="table-wrap">
      <table>
        <thead><tr><th>{f("ref")}</th><th>{f("worker_ref")}</th><th>{f("department")}</th><th>{f("scheme")}</th><th>{f("status")}</th></tr></thead>
        <tbody>
          {referrals.map((r) => (
            <tr key={r.id}>
              <td className="mono">{link ? <Link href={`/${slugFor("S19")}?id=${r.id}`}>{r.ref}</Link> : r.ref}</td>
              <td>{r.person_name}<br /><span className="muted mono">{r.person_ref}</span></td>
              <td>{v(`dept_${r.department}`)}</td><td>{r.scheme}</td><td><Clock r={r} /></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

async function Facts({ r }: { r: Referral }) {
  const { f, v, t, time, date } = await words();
  const rows: [string, React.ReactNode][] = [
    [f("worker_ref"), `${r.person_name} · ${r.person_ref}`], [f("department"), v(`dept_${r.department}`)], [f("scheme"), r.scheme], [f("need"), r.need],
    [t("route"), v(`channel_${r.channel}`)], [t("clockStarted"), date(r.clock_start)], [t("clockRule"), t("clockDays", { n: r.sla_days })],
    [f("ack_reference"), r.ack_reference && `${r.ack_reference} · ${time(r.acknowledged_at)}`],
    [f("dispatch_reference"), r.dispatch_reference && `${r.dispatch_reference} · ${v(`dispatch_${r.dispatch_method}`)}`],
    [t("deficiency"), r.deficiency], [t("resubmission"), r.resubmission],
    [t("departmentDecision"), r.outcome && `${v(`outcome_${r.outcome}`)}: ${r.outcome_note} (${r.outcome_evidence})`],
    [t("deliveryEvidence"), r.closure_evidence], [t("escalation"), r.escalation_reason],
    [t("followUp"), r.follow_up_owner && `${r.follow_up_owner}: ${r.follow_up_note}`],
  ];
  return <dl className="kv">{rows.filter(([, value]) => value).map(([key, value]) => <div key={key}><dt>{key}</dt><dd>{value}</dd></div>)}</dl>;
}

/** A form for one step on one referral: the fields given, a button, and a hidden record number. */
function Step({ action, id, title, submit, children, name, value }: { action: string; id: string; title: string; submit: string; children: React.ReactNode; name?: string; value?: string }) {
  return (
    <ActionForm action={action} className="panel step" key={`${action}-${value ?? ""}-${id}`} reset>
      <h3>{title}</h3>
      <input type="hidden" name="referral_id" value={id} />
      <div className="form-grid">{children}</div>
      <button className="btn btn-main" name={name} value={value}>{submit}</button>
    </ActionForm>
  );
}

const Note = ({ id, name = "note", label }: { id: string; name?: string; label: string }) => (
  <div className="field wide">
    <label htmlFor={`${name}-${id}`}>{label}</label>
    <input id={`${name}-${id}`} name={name} required minLength={5} maxLength={500} className="input" />
  </div>
);

async function Steps({ r, role }: { r: Referral; role: Role }) {
  const { t, v } = await words();
  const facilitation = role === "facilitation";
  const supervisor = role === "supervisor";
  return (
    <>
      {facilitation && r.status === "returned" && (
        <Step action="resubmit_referral" id={r.id} title={t("resubmit")} submit={t("resubmit")}><Note id={`re-${r.id}`} label={t("whatWasCorrected")} /></Step>
      )}
      {facilitation && r.status === "decided" && (
        <Step action="request_closure" id={r.id} title={t("requestClosure")} submit={t("requestClosure")}><Note id={`cl-${r.id}`} name="evidence" label={t("deliveryEvidence")} /></Step>
      )}
      {supervisor && r.status === "closure_requested" && (
        <ActionForm action="verify_closure" className="panel step">
          <h3>{t("verifyClosure")}</h3>
          <input type="hidden" name="referral_id" value={r.id} />
          <div className="form-grid"><Note id={`ve-${r.id}`} label={t("reason")} /></div>
          <div className="buttons">
            <button className="btn btn-main" name="decision" value="close">{t("confirmClose")}</button>
            <button className="btn" name="decision" value="return">{t("returnDraft")}</button>
          </div>
        </ActionForm>
      )}
      {(facilitation || supervisor) && open(r) && !r.escalated_at && (
        <Step action="escalate_referral" id={r.id} title={t("escalate")} submit={t("escalate")}><Note id={`es-${r.id}`} label={t("reason")} /></Step>
      )}
      {supervisor && r.status === "closed" && (
        <Step action="reopen_referral" id={r.id} title={t("reopen")} submit={t("reopen")}><Note id={`op-${r.id}`} label={t("reason")} /></Step>
      )}
      {role === "department" && r.status === "submitted" && (
        <Step action="department_action" id={r.id} title={t("acknowledge")} submit={t("acknowledge")} name="action_taken" value="acknowledge">
          <p className="muted wide">{t("ackIssuedHelp")}</p>
          <Field name="ack_reference" id={`ack-${r.id}`} label={t("ackOwnNumber")} minLength={3} maxLength={80} />
        </Step>
      )}
      {role === "department" && awaiting(r) && (
        <Step action="department_action" id={r.id} title={t("returnDeficiency")} submit={t("returnDeficiency")} name="action_taken" value="return">
          <div className="field wide">
            <label htmlFor={`df-${r.id}`}>{t("deficiency")}</label>
            <input id={`df-${r.id}`} name="note" required minLength={5} maxLength={500} className="input" list="deficiencies" placeholder={t("pickOrType")} autoComplete="off" />
            <datalist id="deficiencies">{[1, 2, 3, 4].map((n) => <option key={n} value={v(`deficiency_${n}`)} />)}</datalist>
          </div>
        </Step>
      )}
      {role === "department" && r.status === "acknowledged" && (
        <Step action="department_action" id={r.id} title={t("recordDecision")} submit={t("recordDecision")} name="action_taken" value="decide">
          <Select name="outcome" id={`outcome-${r.id}`} label={t("outcome")} required options={["approved", "provided", "refused"].map((k) => [k, v(`outcome_${k}`)])} />
          <Field name="evidence" id={`order-${r.id}`} label={t("orderNumber")} required minLength={3} maxLength={120} />
          <Note id={`de-${r.id}`} label={t("reason")} />
        </Step>
      )}
    </>
  );
}

async function Timeline({ r }: { r: Referral }) {
  const [{ v, t, time }] = await Promise.all([words()]);
  return (
    <ol className="panel timeline">
      {r.events?.map((e) => (
        <li key={e.id}>
          <strong>{v(`event_referral_${e.action}`)}</strong>
          <span>{t("doneBy", { name: e.by_name ?? "—", role: e.by_role ? v(`role_${e.by_role}`) : "—" })}</span>
          <span className="muted">{time(e.at)}</span>
          {e.note && <span>{e.note}</span>}
        </li>
      ))}
    </ol>
  );
}

const WITH: Record<string, string> = { submitted: "department", acknowledged: "department", returned: "facilitation", decided: "facilitation", closure_requested: "supervisor" };

/** Who has the referral now and what they do next. */
async function NextStep({ r }: { r: Referral }) {
  const { v, t } = await words();
  if (r.status === "closed") return null;
  return <p className="notice" role="status"><strong>{t("withNow", { who: v(`role_${WITH[r.status]}`) })}</strong> {t(`next_${r.status}`)}</p>;
}

/** Every referral not yet closed, nearest or longest past its due date first. */
async function Pendency({ referrals, role }: { referrals: Referral[]; role: Role }) {
  const { f, v, t, date } = await words();
  const pending = referrals.filter(open).sort((a, b) => a.due_at.localeCompare(b.due_at));
  return (
    <>
      <h2>{t("pendency", { n: pending.length })}</h2>
      {pending.length === 0 ? <p className="panel">{t("noRecords")}</p> : (
        <div className="table-wrap">
          <table>
            <thead><tr><th>{f("ref")}</th><th>{f("scheme")}</th><th>{f("department")}</th><th>{t("pendingWith")}</th><th>{t("ageInDays")}</th><th>{t("dueDate")}</th><th>{f("status")}</th></tr></thead>
            <tbody>{pending.map((r) => (
              <tr key={r.id}>
                <td className="mono">{canOpen(role, "S19") ? <Link href={`/${slugFor("S19")}?id=${r.id}`}>{r.ref}</Link> : r.ref}</td>
                <td>{r.scheme}<br /><span className="muted">{r.person_name}</span></td><td>{v(`dept_${r.department}`)}</td>
                <td>{v(`role_${WITH[r.status]}`)}</td><td>{r.age_days}</td><td>{date(r.due_at)}</td>
                <td><Chip value={r.overdue ? "rejected" : "pending"} label={r.overdue ? t("overdueBy", { n: Math.max(1, -r.days_left) }) : v(`ref_${r.status}`)} /></td>
              </tr>
            ))}</tbody>
          </table>
        </div>
      )}
    </>
  );
}

/** Welfare schemes usually need a valid registration. The referral is not blocked; the officer is told. */
async function BocwNote({ person }: { person?: PersonRow }) {
  const { v, t, date } = await words();
  if (!person) return null;
  const state = bocwState(person);
  if (state === "registered") return null;
  return <p className="notice" role="status">{t("bocwWelfareNote", { state: v(`bocw_${state}`), until: person.bocw_valid_until ? date(person.bocw_valid_until) : "—" })}</p>;
}

export async function ReferralDetail({ user, query }: ScreenProps) {
  const [all, { f, v, t, name }] = await Promise.all([read<Referral[]>("list_referrals"), words()]);
  const r = query.id ? await read<Referral | null>("get_referral", { id: query.id }) : null;
  const facilitation = user.role === "facilitation";
  const q = (query.q ?? "").trim();
  const [people, requests] = facilitation ? await Promise.all([read<PersonRow[]>("list_persons", { q, sort: "name" }), read<ServiceRequest[]>("list_requests")]) : [[], []];
  const chosen = facilitation && query.person ? people.find((p) => p.id === query.person) ?? (await read<PersonRow[]>("list_persons", { q: "" })).find((p) => p.id === query.person) : undefined;
  const request = requests.find((q) => q.id === query.request && q.status === "open");
  return (
    <>
      {all.length > 0 && (
        <RecordPicker path={`/${slugFor("S19")}`} selected={r?.id ?? ""} label={t("referral")} blank={t("chooseReferral")}
          options={all.map((x) => ({ id: x.id, text: `${x.ref} · ${x.person_name} · ${v(`ref_${x.status}`)}` }))} />
      )}
      {query.id && !r && <p className="notice notice-error">{t("notFound")}</p>}
      {r && (
        <>
          <section className="panel">
            <div className="card-head"><h2>{r.ref}</h2><span><Clock r={r} /></span></div>
            <Facts r={r} />
          </section>
          <NextStep r={r} />
          <BocwNote person={people.find((p) => p.ref === r.person_ref)} />
          <Steps r={r} role={user.role} />
          <h2>{t("timeline")}</h2>
          <Timeline r={r} />
        </>
      )}
      {facilitation && !r && !request && !chosen && (
        <>
          <h2>{t("newReferral")}</h2>
          <p className="muted">{t("findWorkerFirst")}</p>
          <Finder screen="S19" q={q} people={people} open={false} param="person" />
        </>
      )}
      {facilitation && (!r || query.request) && (request || chosen) && (
        <ActionForm action="create_referral" className="panel" key={request?.id ?? chosen?.id ?? "new"}>
          <div className="card-head"><h2>{t("newReferral")}</h2></div>
          {request ? (
            <>
              <BocwNote person={people.find((p) => p.ref === request.person_ref)} />
              <input type="hidden" name="request_id" value={request.id} />
              <p className="notice">{request.ref} · {name({ name_en: request.name_en, name_te: request.name_te })}: {request.details}</p>
            </>
          ) : null}
          <div className="form-grid">
            {!request && chosen && (
              <div className="field wide">
                <span className="label">{f("worker_ref")}</span>
                <input type="hidden" name="person_id" value={chosen.id} />
                <p className="chosen-worker"><strong>{name(chosen)}</strong> <span className="mono muted">{chosen.ref}</span> · {v(`bocw_${bocwState(chosen)}`)}{chosen.bocw_number && <span className="mono muted"> · {chosen.bocw_number}</span>} <Link href={`/${slugFor("S19")}`}>{t("changeWorker")}</Link></p>
              </div>
            )}
            <Select name="department" label={f("department")} required options={(request?.scheme && DEPARTMENTS_FOR[request.scheme] || DEPARTMENTS).map((d) => [d, v(`dept_${d}`)])} />
            <Field name="scheme" label={f("scheme")} required minLength={3} maxLength={150} list="schemes" autoComplete="off" defaultValue={request?.scheme ? serviceName(request.scheme, t) : undefined} />
            <Select name="channel" label={t("route")} options={["portal", "manual"].map((c) => [c, v(`channel_${c}`)])} />
            <Field name="need" label={f("need")} required minLength={5} maxLength={500} defaultValue={request?.details} wide />
          </div>
          <datalist id="schemes">{SERVICE_KEYS.map((k) => <option key={k} value={t(`scheme_${k}_name`)} />)}</datalist>
          <div className="checks"><label><input type="checkbox" name="consent" value="true" /> {t("consentShare")}</label></div>
          <button className="btn btn-main">{t("sendReferral")}</button>
        </ActionForm>
      )}
    </>
  );
}

export async function ReferralRegistry({ user, query }: ScreenProps) {
  const [all, requests, { f, v, t, name, time }] = await Promise.all([read<Referral[]>("list_referrals"), read<ServiceRequest[]>("list_requests"), words()]);
  const shown = all.filter((r) => (!query.status || r.status === query.status) && (!query.department || r.department === query.department) && (query.overdue !== "yes" || r.overdue));
  const waiting = requests.filter((q) => q.status === "open");
  return (
    <>
      <h2>{t("workerRequests")}</h2>
      {waiting.length === 0 ? <p className="panel">{t("noRequests")}</p> : (
        <ul className="panel rows">
          {waiting.map((q) => (
            <li key={q.id}>
              <span><strong>{name(q)}</strong> <span className="mono muted">{q.ref}</span></span><span>{q.member_name ? `${q.member_name} (${v(q.member_relation ?? "other")}) · ` : ""}{v(`request_${q.kind}`)}: {q.details}{q.scheme && <span className="muted"> · {serviceName(q.scheme, t)}</span>}</span><span className="muted">{time(q.created_at)}</span>
              <Link className="btn btn-small" href={`/${slugFor("S19")}?request=${q.id}`}>{t("createReferral")}</Link>
            </li>
          ))}
        </ul>
      )}
      <Pendency referrals={all} role={user.role} />
      <h2>{t("referrals")}</h2>
      <form method="get" className="panel toolbar">
        <Select name="status" label={f("status")} blank defaultValue={query.status} options={["submitted", "acknowledged", "returned", "decided", "closure_requested", "closed"].map((s) => [s, v(`ref_${s}`)])} />
        <Select name="department" label={f("department")} blank defaultValue={query.department} options={DEPARTMENTS.map((d) => [d, v(`dept_${d}`)])} />
        <Select name="overdue" label={t("overdue")} blank defaultValue={query.overdue} options={[["yes", t("overdueOnly")]]} />
        <button className="btn">{t("apply")}</button>
        <Link className="btn btn-main" href={`/${slugFor("S19")}`}>{t("newReferral")}</Link>
      </form>
      <ReferralTable referrals={shown} role={user.role} empty={t("noRecords")} />
    </>
  );
}

export async function ManualRoute({ query }: ScreenProps) {
  const [all, { v, t, date }] = await Promise.all([read<Referral[]>("list_referrals"), words()]);
  const usable = all.filter(awaiting);
  const r = usable.find((x) => x.id === query.id);
  return (
    <>
      <p className="notice"><strong>{t("notConnected")}</strong> {t("manualHelp")}</p>
      {usable.length === 0 ? <p className="panel">{t("noOpenReferrals")}</p> : (
        <RecordPicker path={`/${slugFor("S21")}`} selected={r?.id ?? ""} label={t("referral")} blank={t("chooseReferral")}
          options={usable.map((x) => ({ id: x.id, text: `${x.ref} · ${x.person_name} · ${v(`dept_${x.department}`)}` }))} />
      )}
      {r && (
        <>
          <section className="panel"><div className="card-head"><h2>{r.ref}</h2><span><Clock r={r} /></span></div><Facts r={r} /></section>
          <p className="notice">{t("clockUnchanged", { start: date(r.clock_start), due: date(r.due_at) })}</p>
          <Step action="record_manual_route" id={r.id} title={t("recordDispatch")} submit={t("recordDispatch")}>
            <Select name="dispatch_method" label={t("dispatchMethod")} required options={["hand", "post", "email"].map((m) => [m, v(`dispatch_${m}`)])} />
            <Field name="dispatch_reference" label={t("dispatchNumber")} required minLength={3} maxLength={80} />
            <Field name="ack_reference" label={t("ackIfReceived")} maxLength={80} />
          </Step>
        </>
      )}
    </>
  );
}

/** Each referral as its reference and a line about it; opening it shows the full record and the steps. */
async function Cards({ referrals, role, empty, collapsed = false }: { referrals: Referral[]; role: Role; empty: string; collapsed?: boolean }) {
  const { v, t } = await words();
  if (!referrals.length) return <p className="panel">{empty}</p>;
  return (
    <ul className="stack">
      {referrals.map((r) => {
        const body = (
          <>
            <section className="panel"><div className="card-head"><h2>{r.ref}</h2><span><Clock r={r} /></span></div><Facts r={r} /></section>
            <NextStep r={r} />
            <Steps r={r} role={role} />
          </>
        );
        return collapsed ? (
          <li key={r.id} className="case panel">
            <details className="case-details">
              <summary>
                <strong className="mono">{r.ref}</strong> <span>{r.person_name}</span> <span className="mono muted">{r.person_ref}</span> <span className="muted">· {r.scheme}</span>
                <span className="summary-meta"><span className="muted">{v(`dept_${r.department}`)}</span><Chip value={r.overdue ? "rejected" : r.status} label={r.overdue ? t("overdue") : v(`ref_${r.status}`)} /></span>
              </summary>
              {body}
            </details>
          </li>
        ) : <li key={r.id} className="case">{body}</li>;
      })}
    </ul>
  );
}

export async function ClosureAndEscalation({ user }: ScreenProps) {
  const [all, { t }] = await Promise.all([read<Referral[]>("list_referrals"), words()]);
  const supervisor = user.role === "supervisor";
  const closure = all.filter((r) => r.status === (supervisor ? "closure_requested" : "decided"));
  const late = all.filter((r) => r.overdue && !r.escalated_at);
  const closed = all.filter((r) => r.status === "closed");
  return (
    <>
      <h2>{t(supervisor ? "awaitingVerification" : "readyForClosure")}</h2>
      <Cards referrals={closure} role={user.role} empty={t("nothingToApprove")} collapsed />
      <h2>{t("overdueNotEscalated")}</h2>
      <Cards referrals={late} role={user.role} empty={t("noOverdue")} collapsed />
      {supervisor && closed.length > 0 && (<><h2>{t("closedReferrals")}</h2><Cards referrals={closed} role={user.role} empty="" collapsed /></>)}
    </>
  );
}

export async function DepartmentInbox({ user }: ScreenProps) {
  const [all, { t }] = await Promise.all([read<Referral[]>("list_referrals"), words()]);
  return (
    <>
      <p className="muted">{t("inboxHelp")}</p>
      <h2>{t("needsYourAction")}</h2>
      <Cards referrals={all.filter(awaiting)} role={user.role} empty={t("nothingToApprove")} collapsed />
      <h2>{t("otherReferrals")}</h2>
      <ReferralTable referrals={all.filter((r) => !awaiting(r))} role={user.role} empty={t("noRecords")} />
    </>
  );
}

export async function Escalations() {
  const [all, { t, v }] = await Promise.all([read<Referral[]>("list_referrals"), words()]);
  const escalated = all.filter((r) => r.escalated_at && open(r));
  // One read per escalated referral for its history; escalations are few.
  const detail = await Promise.all(escalated.map((r) => read<Referral>("get_referral", { id: r.id })));
  return (
    <>
      <h2>{t("escalatedReferrals")}</h2>
      {detail.length === 0 && <p className="panel">{t("noEscalations")}</p>}
      <ul className="stack">
        {detail.map((r) => (
          <li key={r.id} className="case panel">
            <details className="case-details">
            <summary>
              <strong className="mono">{r.ref}</strong> <span>{r.person_name}</span> <span className="mono muted">{r.person_ref}</span> <span className="muted">· {r.scheme}</span>
              <span className="summary-meta"><span className="muted">{v(`dept_${r.department}`)}</span><Chip value={r.overdue ? "rejected" : r.status} label={r.overdue ? t("overdue") : v(`ref_${r.status}`)} /></span>
            </summary>
            <section className="panel"><div className="card-head"><h2>{r.ref}</h2><span><Clock r={r} /></span></div><Facts r={r} /></section>
            <Step action="assign_follow_up" id={r.id} title={t("assignFollowUp")} submit={t("assignFollowUp")}>
              <Field name="owner" label={t("followUpOwner")} required minLength={2} maxLength={120} id={`owner-${r.id}`} />
              <Note id={`fu-${r.id}`} label={t("instruction")} />
            </Step>
            <details><summary className="link-button">{t("timeline")}</summary><Timeline r={r} /></details>
            </details>
          </li>
        ))}
      </ul>
      <h2>{t("overdueNotEscalated")}</h2>
      <ReferralTable referrals={all.filter((r) => r.overdue && !r.escalated_at)} role="district" empty={t("noOverdue")} />
    </>
  );
}

export async function MyServices({ query }: ScreenProps) {
  const [requests, referrals, record, { f, v, t, time }] = await Promise.all([read<ServiceRequest[]>("list_requests"), read<Referral[]>("list_referrals"), read<Record360 | null>("get_person"), words()]);
  const members = record?.members ?? [];
  const chosen = SERVICE_KEYS.find((k) => k === query.scheme);
  return (
    <>
      <ActionForm action="submit_service_request" className="panel" reset key={`${query.scheme}-${query.member}`}>
        <div className="card-head"><h2>{t("askForHelp")}</h2><Link href={`/${slugFor("S43")}`}>{t("seeSchemes")}</Link></div>
        <div className="form-grid">
          <Select name="member_id" label={t("requestFor")} defaultValue={query.member ?? ""} options={[["", `${t("myself")}${record ? ` · ${record.person.name_en}` : ""}`], ...members.map((m) => [m.id, `${m.name} · ${v(m.relation)}`] as [string, string])]} />
          <Select name="scheme" label={t("serviceWanted")} defaultValue={chosen ?? ""} options={[["", t("otherService")], ...SERVICE_KEYS.map((k) => [k, t(`scheme_${k}_name`)] as [string, string])]} />
          <Select name="kind" label={t("type")} required options={["service", "grievance"].map((k) => [k, v(`request_${k}`)])} />
          <Field name="details" label={t("describe")} required minLength={5} maxLength={500} defaultValue={chosen ? t(`scheme_${chosen}_name`) : undefined} wide />
        </div>
        <button className="btn btn-main">{t("submitRequest")}</button>
      </ActionForm>
      <h2>{t("myRequests")}</h2>
      {requests.length === 0 ? <p className="panel">{t("noRequests")}</p> : (
        <ul className="panel rows">
          {requests.map((q) => <li key={q.id}><span className="mono">{q.ref}</span><span>{q.member_name ? `${q.member_name} (${v(q.member_relation ?? "other")}) · ` : ""}{v(`request_${q.kind}`)}: {q.details}{q.scheme && <span className="muted"> · {serviceName(q.scheme, t)}</span>}</span><Chip value={q.status === "closed" ? "verified" : q.status === "open" ? "pending" : "received"} label={v(`reqstatus_${q.status}`)} />{q.response && <span className="mono">{q.response}</span>}<span className="muted">{time(q.created_at)}</span></li>)}
        </ul>
      )}
      <h2>{t("myReferrals")}</h2>
      {referrals.length === 0 ? <p className="panel">{t("noRecords")}</p> : (
        <div className="table-wrap">
          <table>
            <thead><tr><th>{f("ref")}</th><th>{f("department")}</th><th>{f("scheme")}</th><th>{f("status")}</th></tr></thead>
            <tbody>{referrals.map((r) => <tr key={r.id}><td className="mono">{r.ref}</td><td>{v(`dept_${r.department}`)}</td><td>{r.scheme}</td><td><Clock r={r} /></td></tr>)}</tbody>
          </table>
        </div>
      )}
    </>
  );
}
