// Form LA-09, Education and Career Action Plan and Follow Up Record, printed in English and Telugu.
import en from "@/messages/en.json";
import te from "@/messages/te.json";

type Row = Record<string, string | null>;
export type La09 = Record<string, unknown> & Record<"ref" | "member_ref" | "member_name" | "worker_name" | "worker_ref" | "centre" | "education_stage" | "guardian_name" | "guardian_relation" | "interests" | "preferred_route" | "support_needs" | "counsellor_name" | "career_plan" | "learner_choice" | "review_due" | "follow_up_officer" | "guardian_ack_by" | "guardian_ack_on" | "iecp_pathway" | "iecp_institution" | "iecp_course" | "iecp_assistance" | "iecp_responsible" | "target_date", string | null> & { member: Row; sessions: Row[]; referrals: Row[]; actions: Row[] };

const day = (x?: string | null) => (x ? new Intl.DateTimeFormat("en-IN", { day: "2-digit", month: "short", year: "numeric", timeZone: "Asia/Kolkata" }).format(new Date(x)) : "—");
const both = (a: string, b: string) => (!b || a === b ? a : `${a} / ${b}`);
const ui = (k: string) => both((en.ui as Record<string, string>)[k], (te.ui as Record<string, string>)[k]);
const f = (k: string) => both((en.fields as Record<string, string>)[k], (te.fields as Record<string, string>)[k]);
const v = (k: string) => both((en.values as Record<string, string>)[k] ?? k, (te.values as Record<string, string>)[k] ?? "");

export function La09Sheet({ r }: { r: La09 }) {
  const rows: [string, string | null | undefined][] = [
    [f("ref"), `${r.ref} · ${r.member_ref}`], [ui("dependent"), r.member_name], [ui("familyLink"), `${v(r.member.relation ?? "")} · ${r.worker_name} (${r.worker_ref})`], [ui("centreName"), r.centre],
    [f("dob"), day(r.member.dob)], [f("education_stage"), r.education_stage ?? r.member.education], [f("guardian_name"), r.guardian_name && `${r.guardian_name} (${r.guardian_relation ?? "—"})`],
    [f("interests"), r.interests], [f("preferred_route"), r.preferred_route], [f("support_needs"), r.support_needs],
    [f("mentor"), r.counsellor_name], [ui("sessionsHeld"), r.sessions.map((s) => `${day(s.starts_at)} (${v(`apptmode_${s.mode}`)}, ${v(`appt_${s.status}`)})`).join("; ")],
    [f("iecp_pathway"), r.iecp_pathway ? v(`pathway_${r.iecp_pathway}`) : null], [f("iecp_institution"), r.iecp_institution], [f("iecp_course"), r.iecp_course], [f("iecp_assistance"), r.iecp_assistance], [f("iecp_responsible"), r.iecp_responsible], [f("target_date"), day(r.target_date)], [f("career_plan"), r.career_plan], [f("learner_choice"), r.learner_choice], [f("review_due"), day(r.review_due)], [f("follow_up_officer"), r.follow_up_officer],
  ];
  return (
    <article className="la01">
      <header><strong>APBOCWWB</strong><h1>{ui("la09Title")}</h1></header>
      <table><tbody>{rows.map(([k, x]) => <tr key={k}><th scope="row">{k}</th><td>{x || "—"}</td></tr>)}</tbody></table>
      <table>
        <thead><tr><th>{f("institution")}</th><th>{f("scheme")}</th><th>{f("application_ref")}</th><th>{f("receipt_ref")}</th><th>{ui("stageNow")}</th></tr></thead>
        <tbody>
          {r.referrals.map((x) => <tr key={x.id}><td>{x.programme} · {x.institution}<br />{f("institution_verified_on")}: {day(x.institution_verified_on)}<br />{f("deadline")}: {day(x.deadline)}</td><td>{x.scheme ?? "—"}</td><td>{x.application_ref ?? "—"}</td><td>{x.receipt_ref ?? "—"}</td><td>{v(`edref_${x.status}`)}<br />{x.verified_by ? `${ui("validatedShort")}: ${x.verified_by}` : ""}</td></tr>)}
          {r.referrals.length === 0 && <tr><td colSpan={5}>—</td></tr>}
        </tbody>
      </table>
      <table>
        <thead><tr><th>{ui("serial")}</th><th>{ui("agreedAction")}</th><th>{f("responsible")}</th><th>{ui("dueAck")}</th><th>{ui("outcomeNext")}</th></tr></thead>
        <tbody>
          {r.actions.map((m) => <tr key={m.id}><td>{m.position}</td><td>{m.title}{m.institution && <><br />{m.institution}</>}</td><td>{m.responsible ?? "—"}</td><td>{day(m.follow_up ?? m.planned_on)}<br />{m.acknowledged_by ?? ""}</td><td>{v(`mile_${m.status}`)}{m.note && ` · ${m.note}`}{m.evidence && <><br />{f("evidence")}: {m.evidence}</>}{m.next_action && <><br />{f("next_step")}: {m.next_action}</>}</td></tr>)}
        </tbody>
      </table>
      <p>{ui("la09Instructions")}</p>
      <div className="signs">
        <div><strong>{ui("signLearner")}</strong><p>{r.guardian_ack_by ?? ""}</p><p>{day(r.guardian_ack_on)}</p><p>{ui("signature")}: ______________</p></div>
        <div><strong>{ui("signCounsellor")}</strong><p>{r.counsellor_name}</p><p>{ui("signature")}: ______________</p></div>
        <div><strong>{ui("signSupervisor")}</strong><p>{r.referrals.find((x) => x.verified_by)?.verified_by ?? ""}</p><p>{ui("signature")}: ______________</p></div>
      </div>
    </article>
  );
}
