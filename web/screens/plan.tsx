// The Individual Development Plan: on the worker's record, in the officer's work queue, for the supervisor and for the worker.
import { getMessages } from "next-intl/server";
import Link from "next/link";
import { ActionForm } from "@/components/ActionForm";
import { ProofFile } from "@/components/ProofFile";
import { Reveal } from "@/components/Reveal";
import { RoleStaff, type Staff } from "@/components/RoleStaff";
import { read } from "@/lib/api";
import { slugFor } from "@/lib/pages";
import type { ScreenProps } from "./types";
import { Chip, Field, Select, words } from "./ui";

export type Action = {
  id: string; ref: string; person_id: string; goal: string; action: string; owner: string; follow_up: string; status: string; category: string | null; expected_outcome: string | null; milestone: string | null;
  responsible_role: string | null; target_date: string | null; remarks: string | null; member_id: string | null; request_id: string | null; referral_id: string | null; case_id: string | null; beneficiary: string; relation: string;
  enrolment_id: string | null; offer_id: string | null; outcome: string | null; milestone_met: boolean | null; completed_on: string | null; evidence: string | null; completion_remarks: string | null; further_follow_up: string | null; completed_by: string | null; escalation: string | null; has_file: boolean;
  request: string | null; referral: string | null; referral_status: string | null; case: string | null; case_status: string | null; enrolment: string | null; enrolment_status: string | null; offer: string | null; offer_status: string | null;
};
type Option = { id: string; text: string; status?: string };
type ActionDetail = Action & { worker: string; worker_ref: string; plan_ref: string; member_ref: string | null; cases: Option[]; enrolments: Option[]; offers: Option[]; referrals: Option[] };
type Plan = {
  id: string; ref: string; plan_type: string; title: string; situation: string | null; needs: string[]; aspiration: string | null; coordinator_id: string | null; coordinator_name: string | null; starts_on: string; review_on: string; status: string;
  review_status: string; preferences: string | null; feedback: string | null; reviewed_on: string | null; reviewed_by: string | null; closure: { summary: string; by: string; on: string } | null; created_by_name: string | null; created_at: string; centre: string;
};
type PlanData = { plan: Plan | null; actions: Action[]; events: { id: number; at: string; by_name: string | null; action: string; detail: string | null }[]; members: { id: string; ref: string; name: string; relation: string }[]; staff: Staff[]; requests: Option[]; referrals: Option[] };

const NEEDS = ["skill", "counselling", "employment", "rpl", "certification", "entrepreneurship", "welfare", "dependent_education", "scholarship", "vocational", "grievance", "other"];
const CATEGORIES = ["counselling", "training", "certification", "employment", "education_assistance", "welfare", "grievance", "other"];
const ROLES = ["counsellor", "training", "facilitation", "employment", "registration", "alo", "supervisor"];
const today = () => new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
const inDays = (n: number) => new Date(Date.now() + n * 86_400_000).toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
const late = (a: { status: string; follow_up: string }) => a.status === "open" && a.follow_up < today();

export const planLabels = async () => ((await getMessages()) as unknown as { plan: Record<string, string> }).plan;
const queue = (id: string) => `/${slugFor("S03")}?action=${id}`;

async function StateChip({ a }: { a: { status: string; follow_up: string } }) {
  const l = await planLabels();
  return <Chip value={late(a) ? "rejected" : a.status === "done" ? "done" : a.status === "open" ? "open" : "plain"} label={late(a) ? l.overdue : l[`state_${a.status}`]} />;
}

function Facts({ rows }: { rows: [string, React.ReactNode][] }) {
  return <dl className="kv">{rows.filter(([, x]) => x !== null && x !== undefined && x !== "" && x !== false).map(([k, x]) => <div key={k}><dt>{k}</dt><dd>{x}</dd></div>)}</dl>;
}

async function PlanForm({ person, plan, aspiration }: { person: string; plan?: Plan; aspiration?: string }) {
  const l = await planLabels();
  return (
    <ActionForm action="save_plan" className="panel" key={plan ? `${plan.id}-${plan.title}-${plan.review_on}` : "new"}>
      <input type="hidden" name="person_id" value={person} />
      <div className="form-grid">
        <Select name="plan_type" label={l.plan_type} required defaultValue={plan?.plan_type ?? "individual"} options={["individual", "family"].map((k) => [k, l[`type_${k}`]])} />
        <Field name="title" label={l.title} required minLength={3} maxLength={200} defaultValue={plan?.title === "Development plan" ? "" : plan?.title ?? ""} />
        <Field name="situation" label={l.situation} required minLength={3} maxLength={500} defaultValue={plan?.situation ?? ""} />
        <Field name="aspiration" label={l.aspiration} maxLength={500} defaultValue={plan?.aspiration ?? aspiration ?? ""} />
        <Field name="starts_on" label={l.starts_on} type="date" required defaultValue={plan?.starts_on ?? today()} />
        <Field name="review_on" label={l.review_on} type="date" required defaultValue={plan?.review_on ?? inDays(14)} />
      </div>
      <fieldset className="checks needs"><legend>{l.needs} *</legend>{NEEDS.map((k) => <label key={k}><input type="checkbox" name="needs" value={k} defaultChecked={plan?.needs.includes(k)} /> {l[`need_${k}`]}</label>)}</fieldset>
      <button className="btn btn-main">{plan ? l.savePlan : l.createPlan}</button>
    </ActionForm>
  );
}

async function ActionFields({ data, person, a, worker }: { data: PlanData; person: string; a?: Action; worker: string }) {
  const [l, { v }] = await Promise.all([planLabels(), words()]);
  const id = a?.id ?? "new";
  return (
    <ActionForm action="save_action" className="panel" reset={!a} key={a ? `${a.id}-${a.owner}-${a.follow_up}` : `new-${data.actions.length}`}>
      <input type="hidden" name="person_id" value={person} />
      {a && <input type="hidden" name="action_id" value={a.id} />}
      <div className="form-grid">
        <Select name="beneficiary" id={`ben-${id}`} label={l.beneficiary} defaultValue={a?.member_id ?? ""} options={[["", worker], ...data.members.map((m) => [m.id, `${m.name} (${v(m.relation)})`] as [string, string])]} />
        <Select name="category" id={`cat-${id}`} label={l.category} required blank defaultValue={a?.category ?? ""} options={CATEGORIES.map((k) => [k, l[`cat_${k}`]])} />
        <Field name="goal" id={`goal-${id}`} label={l.goal} required minLength={3} maxLength={200} defaultValue={a?.goal ?? ""} />
        <Field name="action" id={`act-${id}`} label={l.next_action} required minLength={3} maxLength={300} defaultValue={a?.action ?? ""} />
        <Field name="expected_outcome" id={`exp-${id}`} label={l.expected_outcome} required minLength={3} maxLength={300} defaultValue={a?.expected_outcome ?? ""} />
        <Field name="milestone" id={`mil-${id}`} label={l.milestone} required minLength={3} maxLength={200} defaultValue={a?.milestone ?? ""} />
        <RoleStaff id={id} staff={data.staff} role={a?.responsible_role} owner={a?.owner} roles={ROLES.filter((r) => data.staff.some((x) => x.role === r)).map((r) => [r, v(`role_${r}`)])} labels={{ role: l.responsible_role, staff: l.staff }} />
        <Field name="follow_up" id={`fup-${id}`} label={l.follow_up} type="date" required min={a ? undefined : today()} defaultValue={a?.follow_up ?? inDays(7)} />
        <Field name="target_date" id={`tgt-${id}`} label={l.target_date} type="date" defaultValue={a?.target_date ?? ""} />
        {data.requests.length > 0 && <Select name="request_id" id={`req-${id}`} label={l.linked_request} blank defaultValue={a?.request_id ?? ""} options={data.requests.map((x) => [x.id, x.text])} />}
        {data.referrals.length > 0 && <Select name="referral_id" id={`ref-${id}`} label={l.linked_referral} blank defaultValue={a?.referral_id ?? ""} options={data.referrals.map((x) => [x.id, x.text])} />}
        <Field name="remarks" id={`rem-${id}`} label={l.remarks} maxLength={500} defaultValue={a?.remarks ?? ""} />
      </div>
      <button className="btn btn-main">{a ? l.saveAction : l.addAction}</button>
    </ActionForm>
  );
}

async function ReviewForm({ person, officer }: { person?: string; officer: boolean }) {
  const l = await planLabels();
  return (
    <ActionForm action="review_plan" className="panel">
      {person && <input type="hidden" name="person_id" value={person} />}
      <div className="form-grid">
        <Select name="review_status" label={l.review_status} required blank options={["agreed", "revision", "declined"].map((k) => [k, l[`review_${k}`]])} />
        <Field name="preferences" label={l.preferences} maxLength={500} />
        <Field name="feedback" label={l.feedback} maxLength={500} />
      </div>
      {officer && <div className="checks"><label><input type="checkbox" name="discussed" value="true" required /> {l.discussed}</label></div>}
      <button className="btn btn-main">{l.recordReview}</button>
    </ActionForm>
  );
}

/** The plan on the worker's record. */
export async function PlanPanel({ person, name, user }: { person: string; name: string; user: ScreenProps["user"] }) {
  const [data, l, { v, date, time }] = await Promise.all([read<PlanData>("get_plan", { person_id: person }), planLabels(), words()]);
  const desk = user.role === "registration" || user.role === "alo";
  const { plan, actions } = data;
  if (!plan) return desk ? <><p className="panel">{l.noPlan}</p><PlanForm person={person} /></> : <p className="panel">{l.noPlan}</p>;
  const open = actions.filter((a) => a.status === "open");
  const done = actions.filter((a) => a.status === "done").length;
  const live = plan.status !== "closed";
  const overdue = open.filter(late).length;
  const coordinates = desk || data.staff.some((x) => x.id === plan.coordinator_id && x.name === user.nameEn);
  const percent = actions.length ? Math.round((done / actions.length) * 100) : 0;
  return (
    <>
      <section className="panel plan-head">
        <div className="card-head">
          <h2><span className="mono">{plan.ref}</span> {plan.title}</h2>
          <Chip value={plan.status === "closed" ? "closed" : plan.status === "active" ? "active" : "draft"} label={l[`plan_${plan.status}`]} />
        </div>
        <div className="plan-progress"><progress max={100} value={percent} aria-label={l.progress} /><span>{l.counts.replace("{done}", String(done)).replace("{total}", String(actions.length)).replace("{late}", String(overdue))}</span></div>
        <Facts rows={[[l.coordinator, plan.coordinator_name], [l.review_on, date(plan.review_on)], [l.review_status, `${l[`review_${plan.review_status}`]}${plan.reviewed_by ? ` · ${plan.reviewed_by}, ${date(plan.reviewed_on)}` : ""}`], [l.preferences, plan.preferences], [l.feedback, plan.feedback],
          [l.plan_type, l[`type_${plan.plan_type}`]], [l.needs, plan.needs.map((k) => l[`need_${k}`]).join(", ")], [l.situation, plan.situation], [l.aspiration, plan.aspiration], [l.centre, plan.centre], [l.starts_on, date(plan.starts_on)], [l.created, `${plan.created_by_name ?? "—"}, ${date(plan.created_at)}`]]} />
        {plan.closure && <p className="notice notice-ok">{l.closedBy.replace("{name}", plan.closure.by).replace("{date}", date(plan.closure.on))} {plan.closure.summary}</p>}
      </section>

      {live && desk && (
        <div className="plan-tools">
          <Reveal label={l.editPlan}><PlanForm person={person} plan={plan} /></Reveal>
          <Reveal label={l.workerReview} main={plan.review_status !== "agreed"}><ReviewForm person={person} officer /></Reveal>
        </div>
      )}
      {live && user.role === "supervisor" && (
        <Reveal label={l.changeCoordinator}>
          <ActionForm action="reassign_coordinator" className="panel" key={plan.coordinator_id}>
            <input type="hidden" name="plan_id" value={plan.id} />
            <div className="form-grid">
              <Select name="staff_id" label={l.newCoordinator} required blank options={data.staff.filter((x) => ["registration", "alo", "counsellor"].includes(x.role) && x.id !== plan.coordinator_id).map((x) => [x.id, `${x.name} (${v(`role_${x.role}`)})`])} />
              <Field name="reason" label={l.reason} required minLength={5} maxLength={300} />
            </div>
            <button className="btn btn-main">{l.changeCoordinator}</button>
          </ActionForm>
        </Reveal>
      )}

      <h2>{l.actions}</h2>
      {actions.length === 0 && <p className="panel">{l.noActions}</p>}
      <ul className="plan-list">
        {actions.map((a) => (
          <li key={a.id} className="panel">
            <div>
              <h3>{a.goal} <span className="muted mono">{a.ref}</span></h3>
              <p>{a.action}</p>
              <p className="muted">{a.beneficiary} · {a.owner}{a.responsible_role && ` (${v(`role_${a.responsible_role}`)})`} · {l.follow_up} {date(a.follow_up)}</p>
              {a.milestone && <p className="muted">{l.milestone}: {a.milestone}{a.status === "done" && ` · ${l[a.milestone_met ? "met" : "notMet"]}`}</p>}
              {[a.case && `${l.linked_case} ${a.case}`, a.enrolment && `${a.enrolment} · ${v(`att_${a.enrolment_status}`)}`, a.offer && `${a.offer} · ${v(`offer_${a.offer_status}`)}`, a.referral && `${a.referral} · ${v(`ref_${a.referral_status}`)}`].filter(Boolean).map((x) => <p key={String(x)} className="muted">{x}</p>)}
              {a.outcome && <p className="plan-outcome">{a.outcome}{a.evidence && <span className="muted"> · {l.evidence}: {a.evidence}</span>}{a.has_file && <> · <a href={`/action-files/${a.id}`} target="_blank">{l.viewFile}</a></>}</p>}
              {a.escalation && a.status === "open" && <p className="notice">{l.escalated}: {a.escalation}</p>}
            </div>
            <div className="plan-state">
              <StateChip a={a} />
              {a.status === "open" && live && <Link className="btn btn-small" href={queue(a.id)}>{l.openAction}</Link>}
            </div>
          </li>
        ))}
      </ul>
      {live && desk && <Reveal label={l.addAction} main open={actions.length === 0}><ActionFields data={data} person={person} worker={name} /></Reveal>}

      {live && coordinates && (
        <Reveal label={l.closePlan}>
          {open.length > 0 || plan.review_status !== "agreed" ? (
            <p className="notice">{plan.review_status !== "agreed" ? l.closeNeedsReview : l.closeNeedsActions.replace("{n}", String(open.length))}</p>
          ) : (
            <ActionForm action="close_plan" className="panel">
              <input type="hidden" name="plan_id" value={plan.id} />
              <div className="form-grid"><Field name="summary" label={l.closureSummary} required minLength={5} maxLength={500} wide /></div>
              <div className="checks"><label><input type="checkbox" name="worker_reviewed" value="true" required /> {l.outcomesReviewed}</label></div>
              <button className="btn btn-main">{l.closePlan}</button>
            </ActionForm>
          )}
        </Reveal>
      )}
      {!live && desk && <Reveal label={l.newPlan}><PlanForm person={person} /></Reveal>}

      <Reveal label={l.planHistory}>
        <ol className="panel rows">{data.events.map((e) => <li key={e.id} className="event"><strong>{l[`event_${e.action}`] ?? e.action}</strong><span>{e.detail}</span><span className="muted">{e.by_name} · {time(e.at)}</span></li>)}</ol>
      </Reveal>
    </>
  );
}

/** One action, opened from the work queue by the officer who does it. */
export async function ActionPage({ id, user }: { id: string; user: ScreenProps["user"] }) {
  const [a, l, { v, date }] = await Promise.all([read<ActionDetail>("get_action", { action_id: id }), planLabels(), words()]);
  const desk = user.role === "registration" || user.role === "alo";
  const open = a.status === "open";
  // The service this action is about, where its own record is made.
  const kind = a.category;
  const choose: [string, string, Option[], string | null] | null =
    kind === "counselling" ? ["case_id", l.linked_case, a.cases, a.case_id]
      : kind === "training" || kind === "certification" ? ["enrolment_id", l.linked_enrolment, a.enrolments, a.enrolment_id]
      : kind === "employment" ? ["offer_id", l.linked_offer, a.offers, a.offer_id]
      : kind === "education_assistance" || kind === "welfare" ? ["referral_id", l.linked_referral, a.referrals, a.referral_id] : null;
  const go = kind === "counselling" ? (user.role === "counsellor" ? ["S28", l.goCounselling] : null)
    : (kind === "training" || kind === "certification") && user.role === "training" ? ["S25", l.goTraining]
    : kind === "employment" && user.role === "employment" ? ["S24", l.goEmployment]
    : (kind === "education_assistance" || kind === "welfare") && user.role === "facilitation" ? ["S20", l.goReferrals] : null;
  const person = desk ? await read<PlanData>("get_plan", { person_id: a.person_id }) : null;
  return (
    <>
      <p className="links"><Link href={`/${slugFor("S03")}`}>{l.backToQueue}</Link>{desk && <Link href={`/${slugFor("S13")}?id=${a.person_id}`}>{l.openPlan}</Link>}</p>
      <div className="record-head"><div><h2>{a.goal}</h2><p className="muted"><span className="mono">{a.plan_ref} · {a.ref}</span> · {a.worker} ({a.worker_ref})</p></div><StateChip a={a} /></div>
      <section className="panel">
        <Facts rows={[[l.next_action, a.action], [l.beneficiary, a.beneficiary], [l.category, a.category && l[`cat_${a.category}`]], [l.expected_outcome, a.expected_outcome], [l.milestone, a.milestone], [l.staff, a.owner], [l.follow_up, date(a.follow_up)], [l.target_date, a.target_date && date(a.target_date)], [l.linked_request, a.request],
          [l.linked_case, a.case && `${a.case} · ${v(`cstatus_${a.case_status}`)}`], [l.linked_enrolment, a.enrolment && `${a.enrolment} · ${v(`att_${a.enrolment_status}`)}`], [l.linked_offer, a.offer && `${a.offer} · ${v(`offer_${a.offer_status}`)}`], [l.linked_referral, a.referral && `${a.referral} · ${v(`ref_${a.referral_status}`)}`], [l.remarks, a.remarks],
          [l.outcome, a.outcome], [l.evidence, a.evidence], [l.completed_on, a.completed_on && date(a.completed_on)], [l.completion_remarks, a.completion_remarks], [l.further_follow_up, a.further_follow_up], [l.completed_by, a.completed_by], [l.escalated, a.escalation]]} />
        {a.has_file && <p className="links"><a href={`/action-files/${a.id}`} target="_blank">{l.viewFile}</a></p>}
      </section>

      {open && (
        <>
          <p className="next-hint">{l[`proof_${a.category ?? "other"}`]}</p>
          {(go || (kind === "counselling" && desk)) && (
            <div className="buttons">
              {go && <Link className="btn" href={`/${slugFor(go[0])}${go[0] === "S28" ? `?view=new&q=${a.member_ref ?? a.worker_ref}` : ""}`}>{go[1]}</Link>}
              {kind === "counselling" && desk && !a.case && (
                a.member_id ? <Link className="btn" href={`/${slugFor("S28")}?q=${a.member_ref}`}>{l.requestCounselling}</Link>
                  : <ActionForm action="worker_member" className="inline"><input type="hidden" name="person_id" value={a.person_id} /><button className="btn">{l.requestCounselling}</button></ActionForm>
              )}
            </div>
          )}
          <ActionForm action="complete_plan_item" className="panel" key={`${a.case_id}-${a.referral_id}-${a.enrolment}-${a.offer}`}>
            <h2>{l.completeTitle}</h2>
            <input type="hidden" name="item_id" value={a.id} />
            <div className="form-grid">
              {choose && <Select name={choose[0]} label={choose[1]} blank defaultValue={choose[3] ?? (kind === "counselling" && choose[2].length === 1 ? choose[2][0].id : "")} options={choose[2].map((x) => [x.id, x.text])} />}
              <Field name="outcome" label={l.outcome} required minLength={5} maxLength={500} />
              <Field name="evidence" label={l.evidence} required minLength={3} maxLength={300} />
              <Field name="completed_on" label={l.completed_on} type="date" required max={today()} defaultValue={today()} />
              <Select name="milestone_met" label={l.milestoneAchieved} required defaultValue="true" options={[["true", l.met], ["false", l.notMet]]} />
              <Field name="completion_remarks" label={l.completion_remarks} maxLength={500} />
              <Field name="further_follow_up" label={l.further_follow_up} maxLength={300} />
            </div>
            <ProofFile label={a.category === "certification" ? l.certificateFile : l.evidenceFile} done={l.fileAdded} failed={l.fileTooLarge} />
            <button className="btn btn-main">{l.completeAction}</button>
          </ActionForm>
          {choose && (
            <Reveal label={l.linkOnly}>
              <ActionForm action="link_action" className="panel">
                <input type="hidden" name="action_id" value={a.id} />
                <div className="form-grid"><Select name={choose[0]} id="link-record" label={choose[1]} required blank options={choose[2].map((x) => [x.id, x.text])} /><Field name="remarks" id="link-remarks" label={l.remarks} maxLength={500} /></div>
                <button className="btn">{l.saveLink}</button>
              </ActionForm>
            </Reveal>
          )}
          {person && (
            <>
              <Reveal label={l.editAction}><ActionFields data={person} person={a.person_id} a={a} worker={a.worker} /></Reveal>
              <Reveal label={l.dropAction}>
                <ActionForm action="drop_action" className="panel">
                  <input type="hidden" name="action_id" value={a.id} />
                  <div className="form-grid"><Field name="reason" id="drop-reason" label={l.reason} required minLength={5} maxLength={300} wide /></div>
                  <button className="btn btn-reject">{l.dropAction}</button>
                </ActionForm>
              </Reveal>
            </>
          )}
          {user.role === "supervisor" && (
            <ActionForm action="escalate_action" className="panel">
              <input type="hidden" name="action_id" value={a.id} />
              <div className="form-grid"><Field name="note" label={l.escalationNote} required minLength={5} maxLength={300} wide /></div>
              <button className="btn btn-main">{l.escalate}</button>
            </ActionForm>
          )}
        </>
      )}
    </>
  );
}

type Monitor = {
  total: number; active: number; completed: number; pending: number; overdue: number;
  staff: { owner: string; open: number; overdue: number; done: number }[];
  late: { id: string; ref: string; person_id: string; worker: string; goal: string; owner: string; follow_up: string; escalation: string | null }[];
  referrals: { ref: string; scheme: string; status: string; worker: string; person_id: string; owner: string; due: string }[];
  plans: { id: string; ref: string; person_id: string; worker: string; worker_ref: string; title: string; coordinator: string | null; status: string; review_status: string; review_on: string; open: number; overdue: number }[];
};

/** The centre's plans, for the supervisor. */
export async function PlanMonitor() {
  const [m, l, { v, date }] = await Promise.all([read<Monitor>("plan_monitor"), planLabels(), words()]);
  const record = (person: string) => `/${slugFor("S13")}?id=${person}`;
  const table = (heads: string[], rows: React.ReactNode[], empty: string) => (rows.length === 0 ? <p className="panel">{empty}</p> : (
    <div className="table-wrap"><table><thead><tr>{heads.map((h) => <th key={h}>{h}</th>)}</tr></thead><tbody>{rows}</tbody></table></div>
  ));
  return (
    <>
      <ul className="counts">{([[l.totalPlans, m.total], [l.activePlans, m.active], [l.completedPlans, m.completed], [l.pendingActions, m.pending], [l.overdueActions, m.overdue]] as [string, number][]).map(([k, n]) => <li key={k} className="panel"><strong>{n}</strong><span>{k}</span></li>)}</ul>
      <h2>{l.overdueActions}</h2>
      {table([l.worker, l.goal, l.staff, l.follow_up, ""], m.late.map((x) => <tr key={x.id}><td><Link href={record(x.person_id)}>{x.worker}</Link></td><td>{x.goal}<br /><span className="muted mono">{x.ref}</span></td><td>{x.owner}{x.escalation && <><br /><span className="muted">{l.escalated}: {x.escalation}</span></>}</td><td>{date(x.follow_up)}</td><td><Link className="btn btn-small" href={queue(x.id)}>{l.escalate}</Link></td></tr>), l.noneOverdue)}
      <h2>{l.pendingReferrals}</h2>
      {table([l.worker, l.linked_referral, l.status, l.staff], m.referrals.map((x) => <tr key={x.ref}><td><Link href={record(x.person_id)}>{x.worker}</Link></td><td>{x.scheme}<br /><span className="muted mono">{x.ref}</span></td><td>{v(`ref_${x.status}`)}</td><td>{x.owner}</td></tr>), l.noneReferrals)}
      <h2>{l.byStaff}</h2>
      {table([l.staff, l.state_open, l.overdue, l.state_done], m.staff.map((x) => <tr key={x.owner}><td>{x.owner}</td><td>{x.open}</td><td>{x.overdue}</td><td>{x.done}</td></tr>), l.noActions)}
      <h2>{l.allPlans}</h2>
      {table([l.plan, l.worker, l.coordinator, l.review_status, l.pendingActions, l.status], m.plans.map((x) => <tr key={x.id}><td><Link href={record(x.person_id)} className="mono">{x.ref}</Link></td><td>{x.worker}<br /><span className="muted mono">{x.worker_ref}</span></td><td>{x.coordinator ?? "—"}</td><td>{l[`review_${x.review_status}`]}</td><td>{x.open}{x.overdue > 0 && ` · ${x.overdue} ${l.overdue.toLowerCase()}`}</td><td>{l[`plan_${x.status}`]}</td></tr>), l.noPlan)}
    </>
  );
}

type Mine = {
  ref: string; title: string; status: string; centre: string; coordinator: string | null; review_status: string; preferences: string | null; feedback: string | null; review_on: string;
  actions: { ref: string; family: boolean; goal?: string; action?: string; beneficiary?: string | null; owner: string; role: string | null; follow_up: string; status: string; milestone?: string | null; milestone_met?: boolean | null; outcome?: string | null; completed_on?: string | null }[];
} | null;

/** The worker's own view, with their say on it. */
export async function MyPlan() {
  const [d, l, { v, date }] = await Promise.all([read<Mine>("my_plan"), planLabels(), words()]);
  if (!d) return <><h2>{l.myPlan}</h2><p className="panel">{l.noPlan}</p></>;
  const done = d.actions.filter((a) => a.status === "done").length;
  const percent = d.actions.length ? Math.round((done / d.actions.length) * 100) : 0;
  return (
    <>
      <h2>{l.myPlan}</h2>
      <section className="panel plan-head">
        <div className="card-head"><h3><span className="mono">{d.ref}</span> {d.title}</h3><Chip value={d.status === "closed" ? "closed" : "active"} label={l[`plan_${d.status}`]} /></div>
        <div className="plan-progress"><progress max={100} value={percent} aria-label={l.progress} /><span>{l.counts.replace("{done}", String(done)).replace("{total}", String(d.actions.length)).replace("{late}", String(d.actions.filter(late).length))} · {percent}%</span></div>
        <Facts rows={[[l.centre, d.centre], [l.coordinator, d.coordinator], [l.review_status, l[`review_${d.review_status}`]], [l.preferences, d.preferences], [l.feedback, d.feedback]]} />
      </section>
      <ul className="plan-list">
        {d.actions.map((a) => (
          <li key={a.ref} className="panel">
            <div>
              <h3>{a.family ? l.familyAction : a.goal}</h3>
              {!a.family && <p>{a.action}{a.beneficiary && ` · ${l.beneficiary}: ${a.beneficiary}`}</p>}
              <p className="muted">{a.owner}{a.role && ` (${v(`role_${a.role}`)})`} · {l.follow_up} {date(a.follow_up)}</p>
              {a.milestone && <p className="muted">{l.milestone}: {a.milestone}{a.status === "done" && ` · ${l[a.milestone_met ? "met" : "notMet"]}`}</p>}
              {a.status === "done" && a.outcome && <p className="plan-outcome">{a.outcome} · {date(a.completed_on ?? null)}</p>}
            </div>
            <div className="plan-state"><StateChip a={a} /></div>
          </li>
        ))}
      </ul>
      {d.status !== "closed" && <Reveal label={l.giveView} main={d.review_status === "pending"}><ReviewForm officer={false} /></Reveal>}
    </>
  );
}
