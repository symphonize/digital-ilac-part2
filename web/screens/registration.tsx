// S10 registry, S11 intake, S14 duplicate review, S15 approvals.
import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { ActionForm } from "@/components/ActionForm";
import { read } from "@/lib/api";
import type { ApplicationList } from "@/lib/bocw-form";
import { slugFor } from "@/lib/pages";
import { canOpen } from "@/lib/roles";
import { SearchBox } from "@/components/SearchBox";
import { ApplicationTable, bocwLabels } from "./bocw";
import { Documents } from "./documents";
import { Members } from "./person";
import { ReferralTable } from "./referrals";
import type { DuplicateNotes, Correction, DuplicateCase, Person, PersonRow, Record360, Referral, ScreenProps, Trip } from "./types";
import { TripApprovals } from "./training";
import { WorkerRecord } from "./worker-record";
import { Chip, Field, PeopleTable, Select, words } from "./ui";

export async function Registry({ user, query }: ScreenProps) {
  if (query.id) return <WorkerRecord user={user} id={query.id} />;
  const q = query.q ?? "";
  const [people, { t }] = await Promise.all([read<PersonRow[]>("list_persons", { q }), words()]);
  return (
    <>
      <div className="toolbar">
        {/* Search before registering, so one person keeps one record. */}
        <SearchBox path={`/${slugFor("S10")}`} initial={q} label={t("search")} placeholder={t("searchHint")} button={t("search")} />
        {canOpen(user.role, "S44") && <Link className="btn btn-main" href={`/${slugFor("S44")}`}>{t("newRegistration")}</Link>}
      </div>
      <PeopleTable people={people} screen="S10" empty={t("noRecords")} />
    </>
  );
}

export async function Compare({ a, b }: { a: Person; b: Person }) {
  const { f, v, t, date } = await words();
  const rows: [string, (p: Person) => string | null][] = [
    ["ref", (p) => p.ref], ["name_en", (p) => p.name_en], ["gender", (p) => p.gender && v(p.gender)], ["dob", (p) => p.dob && date(p.dob)],
    ["mobile", (p) => p.mobile], ["address", (p) => p.address], ["occupation", (p) => p.occupation], ["status", (p) => v(p.status)],
  ];
  return (
    <div className="table-wrap">
      <table>
        <thead><tr><th /><th>{t("newRecord")}</th><th>{t("existingRecord")}</th></tr></thead>
        <tbody>
          {rows.map(([key, get]) => {
            const same = !["ref", "status"].includes(key) && get(a) && get(a) === get(b);
            return <tr key={key} className={same ? "same" : undefined}><th scope="row">{f(key)}</th><td>{get(a) ?? "—"}</td><td>{get(b) ?? "—"}</td></tr>;
          })}
        </tbody>
      </table>
    </div>
  );
}

export async function Duplicates({ user, query }: ScreenProps) {
  const [cases, notes, { v, t, time }] = await Promise.all([read<DuplicateCase[]>("list_duplicates"), read<DuplicateNotes>("list_duplicate_notes"), words()]);
  const decides = user.role === "supervisor";
  const elsewhere = notes.elsewhere?.length > 0 && (
    <>
      <h2>{t("heldElsewhere")}</h2>
      <div className="table-wrap">
        <table>
          <thead><tr><th>{t("record")}</th><th>{t("aadhaarShort")}</th><th>{t("registeredAt")}</th><th>{t("receivedOn")}</th></tr></thead>
          <tbody>{notes.elsewhere.map((x) => <tr key={x.ref}><td>{x.name} <span className="mono muted">{x.ref}</span></td><td className="mono">{x.aadhaar}</td><td>{x.centre}</td><td>{time(x.at)}</td></tr>)}</tbody>
        </table>
      </div>
    </>
  );
  const reported = notes.reports.length > 0 && (
    <>
      <h2>{t("wrongMatches")}</h2>
      <div className="table-wrap">
        <table>
          <thead><tr><th>{t("record")}</th><th>{t("reason")}</th><th>{t("reportedBy")}</th></tr></thead>
          <tbody>{notes.reports.map((r) => <tr key={r.id}><td>{r.name} <span className="mono muted">{r.ref}</span></td><td>{r.reason}</td><td>{r.by_name}<br /><span className="muted">{time(r.at)}</span></td></tr>)}</tbody>
        </table>
      </div>
    </>
  );
  if (!cases.length) return <>{!elsewhere && <p className="panel">{t("noDuplicates")}</p>}{elsewhere}{reported}</>;
  return (
    <>
    <ul className="stack">
      {cases.map((c) => (
        <li key={c.id} className="panel">
          <details className="case-details" open={query.case === String(c.id) || c.status === "open" || undefined}>
            <summary>
              <strong>{c.new.name_en}</strong> <span className="mono muted">{c.new.ref}</span> <span className="muted">↔</span> <strong>{c.existing.name_en}</strong> <span className="mono muted">{c.existing.ref}</span>
              <span className="summary-meta"><span>{t("matchScore", { score: c.score })}</span><Chip value={c.status} label={v(`case_${c.status}`)} /></span>
            </summary>
          <div className="case-head">
            <span>{t("matchedOn")}: {c.reasons.map((r) => v(`match_${r}`)).join(", ")}</span>
          </div>
          <Compare a={c.new} b={c.existing} />
          {notes.reasons[String(c.id)] && <p className="notice">{t("officerReason")} {notes.reasons[String(c.id)]}</p>}
          {canOpen(user.role, "S13") && (
            <p className="links">
              <Link href={`/${slugFor(canOpen(user.role, "S10") ? "S10" : "S13")}?id=${c.new.id}`}>{c.new.ref}</Link>
              <Link href={`/${slugFor(canOpen(user.role, "S10") ? "S10" : "S13")}?id=${c.existing.id}`}>{c.existing.ref}</Link>
            </p>
          )}
          {c.status !== "open" && <p>{t("decidedBy", { name: c.decided_by ?? "—", at: time(c.decided_at) })}: {c.decision_reason}</p>}
          {decides && (
            <ActionForm action={c.status === "open" ? "decide_duplicate" : "reverse_duplicate"}>
              <input type="hidden" name="case_id" value={c.id} />
              <div className="field">
                <label htmlFor={`reason-${c.id}`}>{t("reason")}</label>
                <input id={`reason-${c.id}`} name="reason" required minLength={5} maxLength={300} className="input" />
              </div>
              <div className="buttons">
                {c.status === "open" ? (
                  <>
                    <button className="btn btn-main" name="decision" value="linked">{t("link")}</button>
                    <button className="btn" name="decision" value="separate">{t("keepSeparate")}</button>
                  </>
                ) : <button className="btn">{t("reverse")}</button>}
              </div>
            </ActionForm>
          )}
          {!decides && c.status === "open" && (
            <>
              <p className="muted">{t("awaitingSupervisor")}</p>
              <ActionForm action="note_duplicate">
                <input type="hidden" name="case_id" value={c.id} />
                <div className="field"><label htmlFor={`note-${c.id}`}>{t("whyDifferent")}</label><input id={`note-${c.id}`} name="reason" required minLength={5} maxLength={300} className="input" defaultValue={notes.reasons[String(c.id)] ?? ""} /></div>
                <button className="btn">{t("sendToSupervisor")}</button>
              </ActionForm>
            </>
          )}
          </details>
        </li>
      ))}
    </ul>
    {elsewhere}
    {reported}
    </>
  );
}

async function BocwLine({ app }: { app: Record360["bocw_app"] }) {
  const [l, { v }] = await Promise.all([getTranslations("la01"), words()]);
  if (!app) return null;
  return <p className="notice">{l("bocwApplication")} <span className="mono">{app.worker_no}</span> · {v(`app_${app.status}`)}{app.reg_no && <> · {l("regNo")} <span className="mono">{app.reg_no}</span></>}</p>;
}

export async function Approvals({ query }: ScreenProps) {
  const [bocw, l, people, corrections, referrals, trips, { f, v, t, name, date }] = await Promise.all([read<ApplicationList>("list_bocw", { status: "pending" }), bocwLabels(), read<PersonRow[]>("list_persons"), read<Correction[]>("list_corrections"), read<Referral[]>("list_referrals"), read<Trip[]>("list_trips"), words()]);
  const closures = referrals.filter((r) => r.status === "closure_requested");
  const waiting = people.filter((p) => p.status === "provisional" && p.bocw_app?.status !== "pending");
  const count = (status: string) => people.filter((p) => p.status === status).length;
  const open = query.id ? await read<Record360 | null>("get_person", { id: query.id }) : null;
  if (open) {
    return (
      <>
        <p className="links"><Link href={`/${slugFor("S15")}`}>{t("backToList")}</Link></p>
        <div className="record-head">
          <div><h2>{name(open.person)}</h2><p className="muted">{open.person.ref} · {open.person.mobile ?? "—"} · {date(open.person.created_at)}</p></div>
          <Chip value={open.person.status} label={v(open.person.status)} />
        </div>
        <dl className="panel facts">
          {([["gender", open.person.gender && v(open.person.gender)], ["dob", open.person.dob && date(open.person.dob)], ["address", open.person.address], ["occupation", open.person.occupation], ["bocw_number", open.person.bocw_number]] as [string, string | null][])
            .map(([k, x]) => <div key={k}><dt>{f(k)}</dt><dd>{x ?? "—"}</dd></div>)}
        </dl>
        <BocwLine app={open.bocw_app} />
        <h2>{t("familyMembers")}</h2>
        <Members record={open} />
        <h2>{t("documents")}</h2>
        <Documents record={open} receive verify />
        {open.bocw_app?.status === "pending" ? (
          <p><Link className="btn btn-main" href={`/${slugFor("S45")}?id=${open.bocw_app.id}`}>{l.decideApplication}</Link></p>
        ) : open.person.status === "provisional" && (
          <ActionForm action="verify_person">
            <input type="hidden" name="person_id" value={open.person.id} />
            <button className="btn btn-main">{t("verifyRecord")}</button>
          </ActionForm>
        )}
      </>
    );
  }
  return (
    <>
      <h2>{l.pendingTitle}</h2>
      <ApplicationTable rows={bocw.rows} empty={l.nonePending} review />
      <h2>{t("recordsToVerify")}</h2>
      <p className="muted">{t("approvalsHint")}</p>
      {waiting.length === 0 ? (
        <div className="panel">
          <p><strong>{t("nothingToApprove")}</strong></p>
          <p>{t("approvalsEmpty", { review: count("review"), linked: count("linked"), verified: count("verified") })}</p>
        </div>
      ) : (
        <ul className="panel rows">
          {waiting.map((p) => (
            <li key={p.id}>
              <Link href={`/${slugFor("S15")}?id=${p.id}`}><strong>{name(p)}</strong></Link>
              <span className="mono muted">{p.ref}{p.bocw_app && ` · ${p.bocw_app.worker_no}`}</span><span className="muted">{p.mobile ?? "—"} · {date(p.created_at)}</span>
              <Chip value={p.status} label={v(p.status)} />
            </li>
          ))}
        </ul>
      )}
      {closures.length > 0 && (
        <>
          <h2>{t("closuresToVerify")}</h2>
          <ReferralTable referrals={closures} role="supervisor" empty="" />
          <p className="links"><Link href={`/${slugFor("S22")}`}>{t("verifyClosure")}</Link></p>
        </>
      )}
      <TripApprovals trips={trips.filter((x) => x.status === "awaiting_approval")} />
      {corrections.length > 0 && <h2>{t("correctionRequests")}</h2>}
      <ul className="stack">
        {corrections.map((c) => (
          <li key={c.id} className="panel">
            <div className="case-head"><strong>{name(c)}</strong><span className="mono">{c.ref}</span></div>
            <p>{f(c.field)}: {c.current ?? "—"} → <strong>{c.new_value}</strong></p>
            <p className="muted">{c.reason}</p>
            <ActionForm action="decide_correction">
              <input type="hidden" name="correction_id" value={c.id} />
              <div className="field">
                <label htmlFor={`corr-${c.id}`}>{t("reason")}</label>
                <input id={`corr-${c.id}`} name="reason" required minLength={5} maxLength={300} className="input" />
              </div>
              <div className="buttons">
                <button className="btn btn-main" name="decision" value="approved">{t("approve")}</button>
                <button className="btn" name="decision" value="rejected">{t("reject")}</button>
              </div>
            </ActionForm>
          </li>
        ))}
      </ul>
      <p className="links"><Link href={`/${slugFor("S14")}`}>{t("openDuplicates")}</Link></p>
    </>
  );
}
