// Pages that put a counselling module beside what the sidebar item already held, according to who is signed in.
import { Reveal } from "@/components/Reveal";
import { read } from "@/lib/api";
import type { ClosableCase } from "./types";
import Link from "next/link";
import { slugFor } from "@/lib/pages";
import { Configuration, Mentors } from "./config";
import { Requisitions } from "./requisition";
import { Closure, CounsellorWork, DependentProfiles, ScholarshipTracker } from "./counselling";
import { WorkAndActivity } from "./dashboard";
import { CounsellingMonitor, DependentTimeline, OutcomeValidation } from "./outcomes";
import { Profile } from "./person";
import { ActionPage } from "./plan";
import { ClosureAndEscalation, Escalations, ReferralDetail } from "./referrals";
import { Approvals } from "./registration";
import { Schemes } from "./schemes";
import type { ScreenProps } from "./types";
import { words } from "./ui";

export async function WorkQueue(props: ScreenProps) {
  if (props.query.action) return <ActionPage id={props.query.action} user={props.user} />;
  return <>{props.user.role === "counsellor" && <CounsellorWork {...props} />}<WorkAndActivity {...props} /></>;
}

/** The counsellor starts with dependents; a worker's own development plan is one tab away. */
export async function ProfilePage(props: ScreenProps) {
  if (props.user.role !== "counsellor") return <Profile {...props} />;
  const { t } = await words();
  const { query } = props;
  const workers = !query.case && (query.view === "workers" || !!query.id || !!query.q);
  return (
    <>
      <nav className="tabs">
        <Link href={`/${slugFor("S13")}`} aria-current={workers ? undefined : "page"}>{t("dependentsTab")}</Link>
        <Link href={`/${slugFor("S13")}?view=workers`} aria-current={workers ? "page" : undefined}>{t("workersTab")}</Link>
      </nav>
      {workers ? <Profile {...props} /> : <DependentProfiles {...props} />}
    </>
  );
}

export async function CounsellingApprovals(props: ScreenProps) {
  // A registration record opened for checking keeps the page to itself.
  if (props.query.id) return <Approvals {...props} />;
  return <><OutcomeValidation {...props} /><Requisitions role={props.user.role} /><Approvals {...props} /></>;
}

export async function ServiceTimeline(props: ScreenProps) {
  if (props.user.role !== "supervisor") return <ReferralDetail {...props} />;
  if (props.query.case) return <DependentTimeline {...props} />;
  return <><DependentTimeline {...props} /><ReferralDetail {...props} /></>;
}

/** Shown to the supervisor only when the closure setting gives that role the authority. */
async function CasesToClose() {
  const [cases, { t }] = await Promise.all([read<ClosableCase[]>("closable_cases"), words()]);
  if (!cases.length) return null;
  return (
    <>
      <h2>{t("casesToClose")}</h2>
      <ul className="stack">{cases.map((c) => <li key={c.id} className="panel"><Reveal label={`${c.ref} · ${c.member_ref}`}><Closure c={c} own={false} /></Reveal></li>)}</ul>
    </>
  );
}

export async function CounsellingClosures(props: ScreenProps) {
  return <>{props.user.role === "supervisor" && <><CounsellingMonitor {...props} /><CasesToClose /></>}<ClosureAndEscalation {...props} /></>;
}

export async function CounsellingEscalations(props: ScreenProps) {
  return <><Escalations />{props.user.role === "district" && <CounsellingMonitor {...props} />}</>;
}

export async function ConfigurationPage() {
  return <><Configuration /><Mentors /></>;
}

export async function SchemesPage(props: ScreenProps) {
  return <>{props.user.role === "counsellor" && <ScholarshipTracker {...props} />}<Schemes {...props} /></>;
}
