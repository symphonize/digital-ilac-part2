"use client";
// What the officer sees after "Check Aadhaar": no record, already registered, or a record that looks like the same person.
import { AlertTriangle, CheckCircle2, XCircle } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { submit } from "@/app/(app)/actions";
import type { DuplicateCheck, DuplicatePages, Holder, Near } from "@/lib/duplicate";
import { useFormMessages } from "./Messages";

type Props = {
  check: DuplicateCheck;
  labels: Record<string, string>;
  pages: DuplicatePages;
  entered: { name: string; dob: string; phone: string; village: string };
  /** The reason already given for going on past the records that look alike. */
  reason: string;
  onDifferent: (reason: string) => void;
  /** The officer is registering a rejected worker again, on the record they already have. */
  again: boolean;
  onAgain: (person: string) => void;
};

const day = (v: string | null) => (v ? new Intl.DateTimeFormat("en-IN", { dateStyle: "medium" }).format(new Date(v)) : "—");
const masked = (v: string) => (v ? `XXXXXX${v.slice(-4)}` : "—");

export function AadhaarResult({ check, labels: l, pages, entered, reason, onDifferent, again, onAgain }: Props) {
  // The only record that looks alike is the worker's own, whose application was turned down.
  const own = check.result === "possible" && check.rejected && check.found.every((m) => m.name_match === "same" && m.same_dob && m.same_mobile) ? check.found[0] : null;
  if (own && check.result === "possible" && check.rejected)
    return (
      <div className="dup dup-stop" role="alert">
        <p><XCircle aria-hidden="true" /> <strong>{l.dupRejected.replace("{no}", check.rejected.application_no)}</strong></p>
        <p>{check.rejected.remarks}</p>
        <div className="buttons">
          {again ? <p className="notice notice-ok" role="status">{l.dupAgainNow.replace("{ref}", own.ref)}</p> : <button type="button" className="btn btn-main" onClick={() => onAgain(own.person_id)}>{l.dupAgain}</button>}
          <Link className="btn" href={`/${pages.record}?id=${own.person_id}`}>{l.dupOpenRecord}</Link>
        </div>
      </div>
    );
  if (check.result === "none")
    return (
      <div className="dup dup-ok" role="status">
        <p><CheckCircle2 aria-hidden="true" /> <strong>{l.dupNone}</strong></p>
        {check.rejected && <p>{l.dupRejected.replace("{no}", check.rejected.application_no)} {check.rejected.remarks}</p>}
      </div>
    );
  if (check.result === "other_centre")
    return (
      <div className="dup dup-stop" role="alert">
        <p><XCircle aria-hidden="true" /> <strong>{l.dupOther.replace("{centre}", check.found.centre)}</strong></p>
        <p>{l.dupOtherHelp}</p>
      </div>
    );
  if (check.result === "registered") return <Registered x={check.found} l={l} pages={pages} />;
  return <Possible matches={check.found} l={l} pages={pages} entered={entered} reason={reason} onDifferent={onDifferent} />;
}

function Registered({ x, l, pages }: { x: Holder; l: Record<string, string>; pages: DuplicatePages }) {
  const { errors } = useFormMessages();
  const [why, setWhy] = useState<string | null>(null);
  const [state, setState] = useState<"" | "sending" | "sent">("");
  const [error, setError] = useState("");
  const expired = !!x.valid_until && x.valid_until < new Date().toISOString().slice(0, 10);
  const next: [string, string] | null =
    !x.application_id ? null
      : x.application_status === "pending" ? [l.dupOpenApplication, `/${pages.application}?id=${x.application_id}`]
      : x.application_status === "returned" ? [l.dupCorrect, `/${pages.correct}?id=${x.application_id}`]
      : expired ? [l.dupRenew, `/${pages.renew}?person=${x.person_id}${x.reg_no ? `&q=${encodeURIComponent(x.reg_no)}` : ""}`]
      : [l.dupViewCard, `/${pages.application}?id=${x.application_id}`];
  const standing = x.application_status ? l[`dupStatus_${x.application_status === "approved" && expired ? "expired" : x.application_status}`] ?? x.application_status : l.dupStatus_record;

  async function report() {
    const data = new FormData();
    data.set("_action", "report_wrong_match"); data.set("person_id", x.person_id); data.set("reason", why ?? "");
    setState("sending"); setError("");
    const result = await submit(data);
    if ("error" in result) { setError(errors[result.error] ?? errors.invalid_value); setState(""); } else setState("sent");
  }

  return (
    <div className="dup dup-stop" role="alert">
      <p><XCircle aria-hidden="true" /> <strong>{l.dupRegistered}</strong></p>
      <div className="dup-card">
        {/* eslint-disable-next-line @next/next/no-img-element -- stored on the application as a data URL */}
        {x.photo && <img src={x.photo} alt={x.name} />}
        <dl className="kv">
          {([[l.dupName, x.name], [l.dupStanding, standing], [l.dupAadhaar, x.aadhaar], [l.dupMobile, x.mobile], [l.dupDob, day(x.dob)], [l.dupPlace, x.place], [l.dupRef, x.ref], [l.dupNumber, x.reg_no ?? x.application_no], [l.dupRemarks, x.application_status === "returned" ? x.remarks : null]] as [string, string | null][])
            .filter(([, value]) => value).map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
        </dl>
      </div>
      <div className="buttons">
        {next && <Link className="btn btn-main" href={next[1]}>{next[0]}</Link>}
        <Link className={next ? "btn" : "btn btn-main"} href={`/${pages.record}?id=${x.person_id}`}>{l.dupOpenRecord}</Link>
        {why === null && state !== "sent" && <button type="button" className="btn" onClick={() => setWhy("")}>{l.dupWrong}</button>}
      </div>
      {why !== null && state !== "sent" && (
        <div className="dup-reason">
          <label className="field"><span>{l.dupWrongWhy} *</span><input className="input" value={why} maxLength={300} onChange={(e) => setWhy(e.target.value)} /></label>
          <button type="button" className="btn" disabled={why.trim().length < 5 || state === "sending"} onClick={() => void report()}>{l.dupSendReport}</button>
        </div>
      )}
      {state === "sent" && <p className="notice notice-ok" role="status">{l.dupReported}</p>}
      {error && <p className="notice notice-error" role="alert">{error}</p>}
    </div>
  );
}

function Possible({ matches, l, pages, entered, reason, onDifferent }: { matches: Near[]; l: Record<string, string>; pages: DuplicatePages; entered: Props["entered"]; reason: string; onDifferent: Props["onDifferent"] }) {
  const [typing, setTyping] = useState(false);
  const [text, setText] = useState("");
  const verdict = (match: "same" | "similar" | "different") => <span className={`chip chip-${match === "different" ? "plain" : "warn"}`}>{l[`dup_${match}`]}</span>;
  const yes = (same: boolean) => verdict(same ? "same" : "different");
  return (
    <div className="dup dup-warn" role="alert">
      <p><AlertTriangle aria-hidden="true" /> <strong>{l.dupPossible}</strong></p>
      {matches.map((m) => {
        const place = !!entered.village && !!m.place?.toLowerCase().includes(entered.village.toLowerCase());
        const rows: [string, string, string, React.ReactNode][] = [
          [l.dupName, entered.name, m.name, verdict(m.name_match)],
          [l.dupDob, day(entered.dob), day(m.dob), yes(m.same_dob)],
          [l.dupMobile, masked(entered.phone), m.mobile, yes(m.same_mobile)],
          [l.dupPlace, entered.village || "—", m.place ?? "—", yes(place)],
        ];
        return (
          <div key={m.person_id}>
            <div className="table-wrap">
              <table className="dup-compare">
                <thead><tr><th /><th>{l.dupEntered}</th><th>{l.dupExisting} <span className="mono">{m.ref}</span></th><th>{l.dupMatch}</th></tr></thead>
                <tbody>{rows.map(([label, mine, theirs, chip]) => <tr key={label}><th scope="row">{label}</th><td>{mine}</td><td>{theirs}</td><td>{chip}</td></tr>)}</tbody>
              </table>
            </div>
            <p><Link className="btn" href={`/${pages.record}?id=${m.person_id}`}>{l.dupSame.replace("{ref}", m.ref)}</Link></p>
          </div>
        );
      })}
      {reason ? <p className="notice notice-ok" role="status">{l.dupContinuing} {reason}</p> : !typing ? <button type="button" className="btn btn-main" onClick={() => setTyping(true)}>{l.dupDifferent}</button> : (
        <div className="dup-reason">
          <label className="field"><span>{l.dupWhy} *</span><input className="input" value={text} maxLength={300} autoFocus onChange={(e) => setText(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); if (text.trim().length >= 5) onDifferent(text.trim()); } }} /></label>
          <button type="button" className="btn btn-main" disabled={text.trim().length < 5} onClick={() => onDifferent(text.trim())}>{l.dupContinue}</button>
        </div>
      )}
    </div>
  );
}
