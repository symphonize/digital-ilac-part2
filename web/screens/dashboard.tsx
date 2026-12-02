// S02 each role's own figures and lists, and S03 the activity history. Everything shown is read from records.
import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { read } from "@/lib/api";
import { slugFor } from "@/lib/pages";
import { canOpen, type Role } from "@/lib/roles";
import { RuleText } from "./config";
import { CounsellorHome } from "./counselling";
import { EmployerHome, EmploymentHome } from "./employment";
import { Figures } from "./figures";
import { FOLLOW_UP_ROLES, FollowUps } from "./followups";
import { ReferralTable } from "./referrals";
import { TrainingHome } from "./training";
import { WorkerHome } from "./worker";
import type { Account, Activity, ConfigVersion, Correction, DuplicateCase, FieldRecord, PersonRow, Referral, ScreenProps, ServiceRequest, Source, Trip } from "./types";
import { Chip, PeopleTable, words } from "./ui";

const Section = ({ title, children }: { title: string; children: React.ReactNode }) => (<><h2>{title}</h2>{children}</>);

async function ActivityTable({ rows, limit }: { rows: Activity[]; limit?: number }) {
  const [{ v, t, time }] = await Promise.all([words()]);
  const list = limit ? rows.slice(0, limit) : rows;
  if (!list.length) return <p className="panel">{t("noActivity")}</p>;
  return (
    <div className="table-wrap">
      <table>
        <thead><tr><th>{t("when")}</th><th>{t("whatHappened")}</th><th>{t("who")}</th><th>{t("note")}</th></tr></thead>
        <tbody>
          {list.map((a) => (
            <tr key={a.id}><td>{time(a.at)}</td><td>{v(`event_${a.action}`)}</td><td>{a.by ?? "—"}{a.role && <><br /><span className="muted">{v(`role_${a.role}`)}</span></>}</td><td>{a.reason ?? "—"}</td></tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const referrals = () => read<Referral[]>("list_referrals");
const count = <T,>(list: T[], test: (x: T) => boolean) => list.filter(test).length;
const isOpen = (r: Referral) => r.status !== "closed";

async function RoleFigures({ role }: { role: Role }) {
  const { v, t, name, date, f } = await words();
  const empty = t("noRecords");

  if (role === "admin") {
    const [accounts, config, activity] = await Promise.all([read<Account[]>("list_accounts"), read<ConfigVersion[]>("list_config"), read<Activity[]>("list_activity")]);
    return (
      <>
        <Figures items={[[t("activeAccounts"), count(accounts, (a) => a.active)], [t("rulesInUse"), count(config, (c) => c.status === "active")]]} hrefs={[`/${slugFor("S04")}`, `/${slugFor("S05")}`]} />
        <Section title={t("rulesInUse")}>
          <div className="table-wrap"><table>
            <thead><tr><th>{t("rules")}</th><th>{t("version")}</th><th>{t("settings")}</th></tr></thead>
            <tbody>{config.filter((c) => c.status === "active").map((c) => (
              <tr key={c.id}><td>{v(`rules_${c.key}`)}</td><td>{c.version}</td><td><RuleText c={c} /></td></tr>
            ))}</tbody>
          </table></div>
        </Section>
        <Section title={t("accounts")}>
          <div className="table-wrap"><table>
            <thead><tr><th>{f("name")}</th><th>{t("role")}</th><th>{f("centre")}</th><th>{f("status")}</th></tr></thead>
            <tbody>{accounts.map((a) => <tr key={a.name_en}><td>{name(a)}</td><td>{v(`role_${a.role}`)}</td><td>{a.centre}</td><td><Chip value={a.active ? "active" : "rejected"} label={t(a.active ? "activeLabel" : "inactive")} /></td></tr>)}</tbody>
          </table></div>
        </Section>
        <Section title={t("recentActivity")}><ActivityTable rows={activity} limit={10} /></Section>
      </>
    );
  }
  if (role === "registration") {
    const [people, field, cases] = await Promise.all([read<PersonRow[]>("list_persons"), read<FieldRecord[]>("list_field_records"), read<DuplicateCase[]>("list_duplicates")]);
    return (
      <>
        <Figures items={[[t("workersRegistered"), count(people, (p) => p.status !== "linked")], [t("provisional"), count(people, (p) => p.status === "provisional")], [t("duplicatesOpen"), count(cases, (c) => c.status === "open"), true], [t("fieldRecords"), field.length], [t("heldForReview"), count(field, (r) => r.status === "conflict"), true]]} hrefs={[`/${slugFor("S10")}`, `/${slugFor("S10")}`, `/${slugFor("S14")}`, `/${slugFor("S18")}`, `/${slugFor("S18")}`]} />
        <Section title={t("recentRegistrations")}><PeopleTable people={people.slice(0, 8)} screen="S13" empty={empty} /></Section>
      </>
    );
  }
  if (role === "supervisor") {
    const [people, cases, corrections, field, list, trips] = await Promise.all([read<PersonRow[]>("list_persons"), read<DuplicateCase[]>("list_duplicates"), read<Correction[]>("list_corrections"), read<FieldRecord[]>("list_field_records"), referrals(), read<Trip[]>("list_trips")]);
    return (
      <>
        <Figures items={[[t("recordsToVerify"), count(people, (p) => p.status === "provisional"), true], [t("duplicatesOpen"), count(cases, (c) => c.status === "open"), true], [t("correctionRequests"), corrections.length, true], [t("heldForReview"), count(field, (r) => r.status === "conflict"), true], [t("closuresToVerify"), count(list, (r) => r.status === "closure_requested"), true], [t("overdueReferrals"), count(list, (r) => r.overdue), true], [t("tripsToApprove"), count(trips, (x) => x.status === "awaiting_approval"), true]]} hrefs={[`/${slugFor("S15")}`, `/${slugFor("S14")}`, `/${slugFor("S15")}`, `/${slugFor("S18")}`, `/${slugFor("S22")}`, `/${slugFor("S22")}`, `/${slugFor("S15")}`]} />
        <Section title={t("referralsNeedingAttention")}><ReferralTable referrals={list.filter((r) => r.overdue || r.status === "closure_requested")} role={role} empty={t("nothingToApprove")} /></Section>
        <Section title={t("recordsToVerify")}><PeopleTable people={people.filter((p) => p.status === "provisional" || p.status === "review")} screen={canOpen(role, "S13") ? "S13" : "S15"} empty={t("nothingToApprove")} /></Section>
      </>
    );
  }
  if (role === "facilitation") {
    const [list, requests] = await Promise.all([referrals(), read<ServiceRequest[]>("list_requests")]);
    return (
      <>
        <Figures items={[[t("openReferrals"), count(list, isOpen)], [t("returnedToYou"), count(list, (r) => r.status === "returned"), true], [t("overdueReferrals"), count(list, (r) => r.overdue), true], [t("readyForClosure"), count(list, (r) => r.status === "decided"), true], [t("workerRequests"), count(requests, (q) => q.status === "open"), true]]} hrefs={[`/${slugFor("S20")}`, `/${slugFor("S20")}?status=returned`, `/${slugFor("S20")}?overdue=yes`, `/${slugFor("S22")}`, `/${slugFor("S20")}`]} />
        <Section title={t("openReferrals")}><ReferralTable referrals={list.filter(isOpen)} role={role} empty={empty} /></Section>
      </>
    );
  }
  if (role === "department") {
    const list = await referrals();
    return (
      <>
        <Figures items={[[t("toAcknowledge"), count(list, (r) => r.status === "submitted"), true], [t("toDecide"), count(list, (r) => r.status === "acknowledged"), true], [t("returnedByYou"), count(list, (r) => r.status === "returned")], [t("overdueReferrals"), count(list, (r) => r.overdue), true], [t("decided"), count(list, (r) => !!r.outcome)]]} hrefs={[`/${slugFor("S36")}`, `/${slugFor("S36")}`, `/${slugFor("S36")}`, `/${slugFor("S36")}`, `/${slugFor("S36")}`]} />
        <Section title={t("assignedReferrals")}><ReferralTable referrals={list} role={role} empty={empty} /></Section>
      </>
    );
  }
  if (role === "district") {
    const list = await referrals();
    return (
      <>
        <Figures items={[[t("openReferrals"), count(list, isOpen)], [t("overdueReferrals"), count(list, (r) => r.overdue), true], [t("escalatedReferrals"), count(list, (r) => !!r.escalated_at && isOpen(r)), true], [t("closedReferrals"), count(list, (r) => r.status === "closed")]]} hrefs={[`/${slugFor("S34")}`, `/${slugFor("S34")}`, `/${slugFor("S34")}`, `/${slugFor("S34")}`]} />
        <Section title={t("referralsNeedingAttention")}><ReferralTable referrals={list.filter((r) => isOpen(r) && (r.overdue || r.escalated_at))} role={role} empty={t("noEscalations")} /></Section>
        <Section title={t("openReferrals")}><ReferralTable referrals={list.filter(isOpen)} role={role} empty={empty} /></Section>
      </>
    );
  }
  if (role === "counsellor") return <CounsellorHome />;
  if (role === "employment") return <EmploymentHome />;
  if (role === "employer") return <EmployerHome />;
  if (role === "training") return <TrainingHome />;
  if (role === "restricted") {
    const people = await read<PersonRow[]>("list_persons");
    return (
      <>
        <Figures items={[[t("workersAtYourCentre"), count(people, (p) => p.status !== "linked")]]} hrefs={[`/${slugFor("S38")}`]} />
        <Section title={t("workersAtYourCentre")}><PeopleTable people={people} screen="S38" empty={empty} /></Section>
      </>
    );
  }
  const sources = await read<Source[]>("list_sources");
  return (
    <>
      <Figures items={[[t("publishedSources"), count(sources, (x) => x.status === "published")], [t("draftVersions"), count(sources, (x) => x.versions.some((y) => y.status === "draft")), true], [t("withdrawnSources"), count(sources, (x) => x.status === "withdrawn")]]} hrefs={[`/${slugFor("S06")}`, `/${slugFor("S06")}`, `/${slugFor("S06")}`]} />
      <Section title={t("knowledgeSources")}>
        {sources.length === 0 ? <p className="panel">{empty}</p> : <ul className="panel rows">{sources.map((x) => <li key={x.id}><span className="mono">{x.reference}</span><span><Link href={`/${slugFor("S06")}`}>{name({ name_en: x.title_en, name_te: x.title_te })}</Link></span><Chip value={x.status === "published" ? "verified" : x.status === "withdrawn" ? "rejected" : "pending"} label={v(`source_${x.status}`)} /></li>)}</ul>}
      </Section>
    </>
  );
}

export async function Dashboard({ user }: ScreenProps) {
  const [roles, { v, name }] = await Promise.all([getTranslations("roles"), words()]);
  if (user.role === "worker") return <WorkerHome />; // carries its own heading
  return (
    <>
      <div className="page-head">
        <h1>{name({ name_en: user.nameEn, name_te: user.nameTe })}</h1>
        <p className="muted">{v(`role_${user.role}`)} · {roles(`${user.role}.duty`)}</p>
      </div>
      <RoleFigures role={user.role} />
      {FOLLOW_UP_ROLES.includes(user.role) && <FollowUps role={user.role} limit={5} />}
    </>
  );
}

export async function WorkAndActivity({ user }: ScreenProps) {
  const [activity, { t }] = await Promise.all([read<Activity[]>("list_activity"), words()]);
  return (
    <>
      {FOLLOW_UP_ROLES.includes(user.role) && <FollowUps role={user.role} />}
      <h2>{t("recentActivity")}</h2>
      <p className="muted">{t(user.role === "admin" ? "activityAll" : "activityOwn")}</p>
      <ActivityTable rows={activity} />
    </>
  );
}
