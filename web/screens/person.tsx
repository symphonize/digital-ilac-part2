// S12 household, S13 profile and development plan, S39 the worker's own profile.
import Link from "next/link";
import { redirect } from "next/navigation";
import { getLocale, getMessages, getTranslations } from "next-intl/server";
import { ActionForm } from "@/components/ActionForm";
import { MemberPapers } from "@/components/MemberPapers";
import { Reveal } from "@/components/Reveal";
import { StudyFields } from "@/components/StudyFields";
import { read } from "@/lib/api";
import { bocwState, bocwTone } from "@/lib/bocw";
import { slugFor } from "@/lib/pages";
import { canOpen } from "@/lib/roles";
import type { ConfigVersion, HouseholdExtra, Payment, PersonRow, Record360, ScreenProps } from "./types";
import { Documents } from "./documents";
import { PlanMonitor, PlanPanel } from "./plan";
import { documentLinks } from "./documents-on-file";
import { Baseline, Bocw } from "./registry-extra";
import { Finder } from "./finder";
import { Chip, Field, Select, words } from "./ui";

/** The monitoring figures head the page until a worker is looked for. */
const screenOnly = (query: ScreenProps["query"]) => !query.q && !query.id;

/** The two officers who register workers. */
const isDesk = (role: ScreenProps["user"]["role"]) => role === "registration" || role === "alo";

/** Find a worker (search, QR code, or the first ten by name) and open the one named in the address. */
async function choose(query: ScreenProps["query"], screen: string) {
  const { t } = await words();
  const q = (query.q ?? "").trim();
  const [people, record] = await Promise.all([
    read<PersonRow[]>("list_persons", { q, sort: "name" }),
    query.id ? read<Record360 | null>("get_person", { id: query.id }) : null,
  ]);
  // One match opens straight away; a scanned code always has one.
  if (!query.id && q && query.open && people.length === 1) redirect(`/${slugFor(screen)}?id=${people[0].id}`);
  const picker = <><Finder screen={screen} q={q} people={people} open={!!record} />{query.id && !record && <p className="notice notice-error">{t("notFound")}</p>}</>;
  return { record, picker };
}

async function Heading({ record, user, screen }: { record: Record360; user: ScreenProps["user"]; screen: string }) {
  const { v, t, name } = await words();
  const p = record.person;
  return (
    <div className="record-head">
      <div>
        <h2>{name(p)}</h2>
        <p className="muted">{p.ref}</p>
      </div>
      <Chip value={p.status} label={v(p.status)} />
      <nav className="links">
        {(["S10", "S12", "S13"] as const).filter((s) => s !== screen && canOpen(user.role, s)).map((s) => (
          <Link key={s} href={`/${slugFor(s)}?id=${p.id}`}>{t(s === "S10" ? "workerDetails" : s === "S12" ? "household" : "profile")}</Link>
        ))}
      </nav>
    </div>
  );
}

export async function Details({ record, user }: { record: Record360; user: ScreenProps["user"] }) {
  const { f, v, date } = await words();
  const p = record.person;
  // Extra fields the Administrator added to registration, shown under their own labels.
  const labels = Object.keys(p.extra ?? {}).length && ["registration", "alo", "supervisor", "counsellor"].includes(user.role)
    ? ((await read<ConfigVersion[]>("list_config")).find((c) => c.key === "intake" && c.status === "active")?.value.extra ?? []) : [];
  const te = (await getLocale()) === "te";
  const rows: [string, string | number | null][] = [
    ["gender", p.gender && v(p.gender)], ["dob", p.dob && date(p.dob)], ["mobile", p.mobile], ["address", p.address], ["occupation", p.occupation],
    ["experience_years", p.experience_years], ["source", v(p.source)],
  ];
  return (
    <dl className="panel facts">
      {rows.map(([key, value]) => <div key={key}><dt>{f(key)}</dt><dd>{value ?? "—"}</dd></div>)}
      {labels.filter((e) => p.extra?.[e.key]).map((e) => <div key={e.key}><dt>{te ? e.label_te : e.label_en}</dt><dd>{p.extra?.[e.key]}</dd></div>)}
    </dl>
  );
}

export async function Members({ record }: { record: Record360 }) {
  const { f, v, t, date } = await words();
  if (!record.members.length) return <p className="panel">{t("noMembers")}</p>;
  return (
    <div className="table-wrap">
      <table>
        <thead><tr>{["ref", "name", "relation", "dob", "education", "study_institution", "occupation", "needs"].map((k) => <th key={k}>{f(k)}</th>)}</tr></thead>
        <tbody>
          {record.members.map((m) => (
            <tr key={m.id}><td>{m.ref}</td><td>{m.name}</td><td>{v(m.relation)}</td><td>{date(m.dob)}</td><td>{m.education ?? "—"}</td><td>{m.study?.study_institution ?? "—"}{m.study?.study_place && <><br /><span className="muted">{m.study.study_place}</span></>}</td><td>{m.occupation ?? "—"}</td><td>{m.needs ?? "—"}</td></tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const PAPERS = ["aadhaar", "age_proof", "education", "relationship"];

async function studyLabels() {
  const [messages, { f, t }] = await Promise.all([getMessages(), words()]);
  const study = (messages as unknown as { study: Record<string, string> }).study;
  return { ...study, education: f("education"), educationHint: t("educationHint"), educationOther: t("educationOther") };
}

async function Papers({ member, filed = [] }: { member?: string; filed?: string[] }) {
  const [{ v, t }, b] = await Promise.all([words(), getTranslations("bocw")]);
  const english = (await import("@/messages/en.json")).default.values as Record<string, string>;
  return <MemberPapers member={member} papers={PAPERS.map((k) => ({ kind: k, label: v(`cdoc_${k}`), title: english[`cdoc_${k}`], filed: filed.includes(`counselling-${k}`) }))}
    labels={{ title: t("memberDocuments"), uploaded: b("uploaded"), notUploaded: b("notUploaded"), upload: b("upload"), choose: b("chooseFile"), failed: t("proofTooLarge") }} />;
}

/** One family member: what is on file, and the details and documents the officer may add. */
async function MemberCard({ m, labels }: { m: Record360["members"][number]; labels: Record<string, string> }) {
  const [files, { f, v, t }] = await Promise.all([documentLinks(m.id), words()]);
  return (
    <li className="panel">
      <div className="card-head"><h3>{m.name} <span className="muted mono">{m.ref}</span></h3><span className="muted">{v(m.relation)}{m.education && ` · ${m.education}`}{m.study?.study_institution && ` · ${m.study.study_institution}`}</span></div>
      <p className="doc-chips">{files.length ? files.map((x) => <span key={x.key} className="chip chip-ok">{x.label} · {t("proofUploaded")}</span>) : <span className="muted">{t("noMemberDocuments")}</span>}</p>
      <Reveal label={t("memberEdit")}>
        <ActionForm action="update_member" key={`${m.id}-${files.length}-${m.education}-${m.study?.study_institution}`}>
          <input type="hidden" name="member_id" value={m.id} />
          <StudyFields id={m.id} education={m.education} study={m.study} labels={labels} />
          <div className="form-grid">
            <Field name="occupation" id={`oc-${m.id}`} label={f("occupation")} maxLength={80} defaultValue={m.occupation ?? ""} />
            <Field name="needs" id={`nd-${m.id}`} label={f("needs")} maxLength={300} defaultValue={m.needs ?? ""} />
          </div>
          <Papers member={m.name} filed={files.map((x) => x.key)} />
          <button className="btn btn-main">{t("saveMember")}</button>
        </ActionForm>
      </Reveal>
    </li>
  );
}

export async function Household({ user, query }: ScreenProps) {
  const { record, picker } = await choose(query, "S12");
  if (!record) return picker;
  const [{ f, v, t }, extra] = await Promise.all([words(), read<HouseholdExtra>("get_household", { id: record.person.id })]);
  const desk = record.person.status !== "linked" && isDesk(user.role);
  const labels = await studyLabels();
  const opts = (...keys: string[]) => keys.map((k) => [k, v(k)] as [string, string]);
  return (
    <>
      {picker}
      <Heading record={record} user={user} screen="S12" />
      <Baseline record={record} extra={extra} edit={desk} />
      <h2>{t("familyMembers")}</h2>
      <Members record={record} />
      {desk && record.members.length > 0 && <ul className="stack">{record.members.map((m) => <MemberCard key={m.id} m={m} labels={labels} />)}</ul>}
      {record.person.status !== "linked" && (
        <ActionForm action="add_member" className="panel" reset key={`new-${record.members.length}`}>
          <h2>{t("addMember")}</h2>
          <input type="hidden" name="person_id" value={record.person.id} />
          <div className="form-grid">
            <Field name="name" label={f("name")} required minLength={2} maxLength={120} />
            <Select name="relation" label={f("relation")} required blank options={opts("spouse", "son", "daughter", "parent", "sibling", "other")} />
            <Field name="dob" label={f("dob")} type="date" min="1900-01-02" max={new Date().toISOString().slice(0, 10)} />
            <Select name="gender" label={f("gender")} blank options={opts("female", "male", "other")} />
            <Field name="occupation" label={f("occupation")} maxLength={80} />
            <Field name="needs" label={f("needs")} maxLength={300} wide />
          </div>
          <StudyFields id="new" labels={labels} />
          {desk && <Papers />}
          <button className="btn btn-main">{t("addMember")}</button>
        </ActionForm>
      )}
    </>
  );
}

export async function Profile({ user, query }: ScreenProps) {
  const { record, picker } = await choose(query, "S13");
  if (!record) return user.role === "supervisor" && screenOnly(query) ? <><PlanMonitor />{picker}</> : picker;
  const { v, t, date, time } = await words();
  const p = record.person;
  const desk = p.status !== "linked" && isDesk(user.role);
  const roles = await getTranslations("roles");
  // The plan is what this page is for, so it opens first; everything else is one press away.
  const seesHistory = user.role === "supervisor" || isDesk(user.role);
  // Whoever has the registry reads details and documents there, so this page keeps to the plan.
  const registry = canOpen(user.role, "S10");
  const tabs = ["plan", ...(registry ? [] : ["profile", "documents"]), ...(seesHistory ? ["history"] : [])];
  const tab = tabs.includes(query.tab ?? "") ? query.tab! : "plan";
  const [extra, payments] = await Promise.all([
    tab === "profile" ? read<HouseholdExtra>("get_household", { id: p.id }) : null,
    tab === "documents" ? read<Payment[]>("list_payments", { person_id: p.id }) : null,
  ]);
  const state = bocwState(p);
  return (
    <>
      {picker}
      <Heading record={record} user={user} screen="S13" />
      <p className="person-line">
        {[p.occupation, p.mobile, p.dob && date(p.dob)].filter(Boolean).map((x) => <span key={x}>{x}</span>)}
        <Chip value={bocwTone(state)} label={v(`bocw_${state}`)} />
      </p>
      {query.done === "registered" && <p className="notice notice-ok" role="status">{t("registeredDone")}</p>}
      {query.done === "review" && <p className="notice" role="status">{t("registeredReview")}</p>}
      {p.status === "linked" && <p className="notice notice-error">{t("linkedNotice")} <Link href={`/${slugFor("S13")}?id=${p.linked_to}`}>{t("openLinked")}</Link></p>}
      {record.open_cases > 0 && canOpen(user.role, "S14") && <p className="notice"><Link href={`/${slugFor("S14")}`}>{t("openDuplicates")}</Link></p>}
      <nav className="record-tabs" aria-label={t("recordSections")}>
        {tabs.map((k) => <Link key={k} href={`/${slugFor("S13")}?id=${p.id}${k === "plan" ? "" : `&tab=${k}`}`} aria-current={tab === k ? "page" : undefined} scroll={false}>{k === "history" ? t("history") : t(`tab_${k}`)}</Link>)}
      </nav>

      {tab === "plan" && <PlanPanel person={p.id} name={p.name_en} user={user} />}

      {extra && (
        <>
          <Details record={record} user={user} />
          <p className="links"><a href={`/print/la-01?id=${p.id}`} target="_blank">{(await getTranslations("la01"))("print")}</a></p>
          <Bocw record={record} extra={extra} edit={desk ? user.role : undefined} />
        </>
      )}

      {payments && (
        <>
          <h2>{t("documents")}</h2>
          <Documents record={record} receive={desk} />
          {payments.length > 0 && (
            <>
              <h2>{t("feeTitle")}</h2>
              <ul className="panel rows">
                {payments.map((x) => <li key={x.id}><span className="mono">{x.ref}</span><span>₹{x.amount} · {v(`fee_${x.mode}`)}</span><span className="mono muted">{x.reference}</span><span className="muted">{time(x.at)} · {x.by_name}</span></li>)}
              </ul>
            </>
          )}
          <h2>{t("consent")}</h2>
          <ul className="panel rows">
            {record.consents.map((c) => <li key={c.purpose}><span>{v(`consent_${c.purpose}`)}</span><Chip value={c.given ? "active" : "rejected"} label={t(c.given ? "given" : "notGiven")} /><span className="muted">{time(c.at)}</span></li>)}
          </ul>
        </>
      )}

      {tab === "history" && (
        <ol className="panel rows">
          {record.history.map((h, i) => (
            <li key={i} className="event">
              <strong>{v(`event_${h.action}`)}</strong>
              <span>{t("doneBy", { name: h.by ?? "—", role: h.role ? roles(`${h.role}.name` as never) : "—" })}</span>
              <span className="muted">{time(h.at)}</span>
              {h.reason && <span>{t("reason")}: {h.reason}</span>}
            </li>
          ))}
          {record.history.length === 0 && <li>{t("noHistory")}</li>}
        </ol>
      )}
    </>
  );
}
