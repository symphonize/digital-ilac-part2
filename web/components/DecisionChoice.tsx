"use client";
// The supervisor picks one outcome, gives the reason where one is needed, then confirms it.
import { CheckCircle2, RotateCcw, XCircle } from "lucide-react";
import { useState } from "react";

const OUTCOMES = [
  { value: "approved", Icon: CheckCircle2, title: "approve", note: "approveNote", confirm: "confirmApprove", reasons: [] },
  { value: "returned", Icon: RotateCcw, title: "return", note: "returnNote", confirm: "confirmReturn", reasons: ["reasonPhoto", "reasonDeclaration", "reasonMismatch"] },
  { value: "rejected", Icon: XCircle, title: "reject", note: "rejectNote", confirm: "confirmReject", reasons: ["reasonNotEligible", "reasonDuplicate", "reasonNoProof"] },
] as const;

export function DecisionChoice({ labels: l, name, remarks }: { labels: Record<string, string>; name: string; remarks: string }) {
  const [choice, setChoice] = useState("");
  const [text, setText] = useState("");
  const picked = OUTCOMES.find((o) => o.value === choice);
  const needsReason = !!picked && picked.value !== "approved";
  return (
    <>
      <h2>{l.decisionTitle}</h2>
      <p className="muted">{l.decisionHint}</p>
      <div className="outcomes" role="radiogroup" aria-label={l.decisionTitle}>
        {OUTCOMES.map(({ value, Icon, title, note }) => (
          <label key={value} className={`outcome outcome-${value}${choice === value ? " on" : ""}`}>
            <input type="radio" className="sr-only" name="decision" value={value} required checked={choice === value} onChange={() => { setChoice(value); setText(""); }} />
            <Icon aria-hidden="true" /><strong>{l[title]}</strong><span>{l[note]}</span>
          </label>
        ))}
      </div>
      {picked && (
        <div className={`confirm confirm-${picked.value}`}>
          {needsReason && (
            <div className="quick" role="group" aria-label={l.quickReasons}>
              {picked.reasons.map((r) => <button key={r} type="button" onClick={() => setText(l[r])}>{l[r]}</button>)}
            </div>
          )}
          <div className="field">
            <label htmlFor="remarks">{remarks}{needsReason && <span className="req" aria-hidden="true"> *</span>}</label>
            <textarea key={picked.value} id="remarks" name="remarks" className="input" rows={2} maxLength={500} required={needsReason} minLength={needsReason ? 5 : undefined} value={text} onChange={(e) => setText(e.target.value)} />
          </div>
          <button className="btn confirm-button">{l[picked.confirm].replace("{name}", name)}</button>
        </div>
      )}
    </>
  );
}
