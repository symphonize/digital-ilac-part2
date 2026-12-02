// S10 registry, S11 intake, S14 duplicate review, S15 approvals.
import { randomUUID } from "node:crypto";
import Link from "next/link";
import { ActionForm } from "@/components/ActionForm";
import { read } from "@/lib/api";
import { slugFor } from "@/lib/pages";
import { canOpen } from "@/lib/roles";
import { SearchBox } from "@/components/SearchBox";
import { IntakeRest } from "@/components/IntakeRest";
import { REGISTRATION_FEE } from "@/lib/fees";
import { captureText } from "./capture";
import { Documents } from "./documents";
import { BOCW } from "./registry-extra";
import { ReferralTable } from "./referrals";
import type { ConfigVersion, Correction, DuplicateCase, Person, PersonRow, Record360, Referral, ScreenProps, Trip } from "./types";
import { TripApprovals } from "./training";
import { Chip, Field, PeopleTable, Select, words } from "./ui";

export async function Registry({ user, query }: ScreenProps) {
  const q = query.q ?? "";
  const [people, { t }] = await Promise.all([read<PersonRow[]>("list_persons", { q }), words()]);
  return (
    <>
      <div className="toolbar">
        {/* Search before registering, so one person keeps one record. */}
        <SearchBox path={`/${slugFor("S10")}`} initial={q} label={t("search")} placeholder={t("searchHint")} button={t("search")} />
        {user.role === "registration" && <Link className="btn btn-main" href={`/${slugFor("S11")}`}>{t("newRegistration")}</Link>}
      </div>
      <PeopleTable people={people} screen="S13" empty={t("noRecords")} />
    </>
  );
}

export async function Intake() {
  const [versions, { f, v, t }] = await Promise.all([read<ConfigVersion[]>("list_config"), words()]);
  const rule = versions.find((c) => c.key === "intake" && c.status === "active")!;
  const need = (name: string) => rule.value.required.includes(name);
  const opts = (...keys: string[]) => keys.map((k) => [k, v(k)] as [string, string]);
  const today = new Date().toISOString().slice(0, 10);
  return (
    <ActionForm action="register_person" className="panel">
      <p className="muted">{t("intakeRule", { version: rule.version })}</p>
      <input type="hidden" name="request_id" value={randomUUID()} />
      <h2>{t("identity")}</h2>
      <div className="form-grid">
        <Field name="name_en" label={f("name_en")} required minLength={2} maxLength={120} autoComplete="off" />
        <Select name="gender" label={f("gender")} blank required={need("gender")} options={opts("female", "male", "other")} />
        <Field name="dob" label={f("dob")} type="date" required={need("dob")} min="1900-01-02" max={today} />
        <Field name="mobile" label={f("mobile")} required={need("mobile")} inputMode="numeric" pattern="[6-9][0-9]{9}" title={t("mobileHint")} maxLength={10} autoComplete="off" />
        <Select name="source" label={f("source")} options={opts("walk_in", "outreach", "labour_adda", "worksite")} />
        <Field name="address" label={f("address")} required={need("address")} maxLength={300} wide />
      </div>
      <h2>{t("work")}</h2>
      <div className="form-grid">
        <Field name="occupation" label={f("occupation")} required={need("occupation")} maxLength={80} />
        <Field name="experience_years" label={f("experience_years")} type="number" min={0} max={70} />
      </div>
      <IntakeRest text={await captureText()} labels={{
        work: { bocwStatus: f("bocw_status"), bocwNumber: f("bocw_number"), bocwUntil: f("bocw_valid_until"), cardRequired: t("bocwCardRequired"),
          statuses: opts(...BOCW.map((k) => `bocw_${k}`)).map(([key, text]) => [key.slice(5), text] as [string, string]) },
        documents: { title: t("documentsReceived"), hint: t("documentsHint"), received: t("receivedOnPaper"), kinds: ["photo", "identity", "address", "bocw_card"].map((kind) => ({ kind, label: v(`doc_${kind}`) })) },
        fee: { title: t("feeTitle"), hint: t("feeHint"), mode: t("feeMode"), none: t("feeNone"), cash: t("feeCash"), upi: t("feeUpi"), amount: t("feeAmount"), reference: t("feeReference"),
          referenceCash: t("feeReferenceCash"), referenceUpi: t("feeReferenceUpi"), defaultAmount: REGISTRATION_FEE, info: [t("feeInfo1"), t("feeInfo2"), t("feeInfo3")] },
      }} />
      <h2>{t("consent")}</h2>
      <div className="checks column">
        <label><input type="checkbox" name="consent_registration" value="true" required /> {t("consentRegistration")} *</label>
        <label><input type="checkbox" name="consent_notices" value="true" /> {t("consentNotices")}</label>
      </div>
      <button className="btn btn-main">{t("register")}</button>
    </ActionForm>
  );
}

async function Compare({ a, b }: { a: Person; b: Person }) {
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
  const [cases, { v, t, time }] = await Promise.all([read<DuplicateCase[]>("list_duplicates"), words()]);
  const decides = user.role === "supervisor";
  if (!cases.length) return <p className="panel">{t("noDuplicates")}</p>;
  return (
    <ul className="stack">
      {cases.map((c) => (
        <li key={c.id} className="panel">
          <details className="case-details" open={query.case === String(c.id) || undefined}>
            <summary>
              <strong>{c.new.name_en}</strong> <span className="mono muted">{c.new.ref}</span> <span className="muted">↔</span> <strong>{c.existing.name_en}</strong> <span className="mono muted">{c.existing.ref}</span>
              <span className="summary-meta"><span>{t("matchScore", { score: c.score })}</span><Chip value={c.status} label={v(`case_${c.status}`)} /></span>
            </summary>
          <div className="case-head">
            <span>{t("matchedOn")}: {c.reasons.map((r) => v(`match_${r}`)).join(", ")}</span>
          </div>
          <Compare a={c.new} b={c.existing} />
          {canOpen(user.role, "S13") && (
            <p className="links">
              <Link href={`/${slugFor("S13")}?id=${c.new.id}`}>{c.new.ref}</Link>
              <Link href={`/${slugFor("S13")}?id=${c.existing.id}`}>{c.existing.ref}</Link>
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
          {!decides && c.status === "open" && <p className="muted">{t("awaitingSupervisor")}</p>}
          </details>
        </li>
      ))}
    </ul>
  );
}

export async function Approvals() {
  const [people, corrections, referrals, trips, { f, v, t, name, date }] = await Promise.all([read<PersonRow[]>("list_persons"), read<Correction[]>("list_corrections"), read<Referral[]>("list_referrals"), read<Trip[]>("list_trips"), words()]);
  const closures = referrals.filter((r) => r.status === "closure_requested");
  const waiting = people.filter((p) => p.status === "provisional");
  const count = (status: string) => people.filter((p) => p.status === status).length;
  // shortcut: one read per waiting record, newest 20; add a single list function if centres queue more.
  const records = await Promise.all(waiting.slice(0, 20).map((p) => read<Record360>("get_person", { id: p.id })));
  return (
    <>
      <p className="muted">{t("approvalsHint")}</p>
      {records.length === 0 && (
        <div className="panel">
          <p><strong>{t("nothingToApprove")}</strong></p>
          <p>{t("approvalsEmpty", { review: count("review"), linked: count("linked"), verified: count("verified") })}</p>
        </div>
      )}
      <ul className="stack">
        {records.map((r) => (
          <li key={r.person.id}>
            <div className="record-head">
              <div><h2>{name(r.person)}</h2><p className="muted">{r.person.ref} · {r.person.mobile ?? "—"} · {date(r.person.created_at)}</p></div>
              <Chip value={r.person.status} label={v(r.person.status)} />
            </div>
            <Documents record={r} receive verify />
            <ActionForm action="verify_person">
              <input type="hidden" name="person_id" value={r.person.id} />
              <button className="btn btn-main">{t("verifyRecord")}</button>
            </ActionForm>
          </li>
        ))}
      </ul>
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
