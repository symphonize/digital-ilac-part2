"use client";
// The BOCW registration, documents and fee part of the intake form: what is asked depends on what is chosen.
import { useRef, useState } from "react";
import type { Details } from "@/lib/scan";
import { type CaptureText, DocumentCapture } from "./DocumentCapture";

export type IntakeLabels = {
  work: { bocwStatus: string; bocwNumber: string; bocwUntil: string; statuses: [string, string][]; cardRequired: string };
  documents: { title: string; hint: string; kinds: { kind: string; label: string }[]; received: string };
  fee: { title: string; hint: string; mode: string; none: string; cash: string; upi: string; amount: string; reference: string; referenceCash: string; referenceUpi: string; defaultAmount: number; info: string[] };
};

export function IntakeRest({ labels, text }: { labels: IntakeLabels; text: CaptureText }) {
  const root = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState("not_registered");
  const [mode, setMode] = useState("");
  const registered = status === "registered";
  const value = (name: string) => String((new FormData(root.current!.closest("form")!)).get(name) ?? "");
  const details = (): Details => ({ name: value("name_en"), address: value("address"), mobile: value("mobile"), dob: value("dob"), gender: value("gender"), bocwNumber: value("bocw_number"), bocwUntil: value("bocw_valid_until") });
  const { work, documents, fee } = labels;
  return (
    <div ref={root}>
      <div className="form-grid">
        <div className="field">
          <label htmlFor="bocw_status">{work.bocwStatus}</label>
          <select id="bocw_status" name="bocw_status" className="input" value={status} onChange={(e) => setStatus(e.target.value)}>
            {work.statuses.map(([key, label]) => <option key={key} value={key}>{label}</option>)}
          </select>
        </div>
        {registered && (
          <>
            <div className="field">
              <label htmlFor="bocw_number">{work.bocwNumber}<span className="req" aria-hidden="true"> *</span></label>
              <input id="bocw_number" name="bocw_number" className="input" required maxLength={40} autoComplete="off" />
            </div>
            <div className="field">
              <label htmlFor="bocw_valid_until">{work.bocwUntil}<span className="req" aria-hidden="true"> *</span></label>
              <input id="bocw_valid_until" name="bocw_valid_until" type="date" className="input" required />
            </div>
          </>
        )}
      </div>
      {registered && <p className="notice" role="status">{work.cardRequired}</p>}

      <h2>{documents.title}</h2>
      <p className="muted">{documents.hint}</p>
      <div className="captures">
        {documents.kinds.map(({ kind, label }) => (
          <div key={kind} className="capture-block" hidden={kind === "bocw_card" && !registered}>
            {(kind !== "bocw_card" || registered) && (
              <>
                <DocumentCapture form kind={kind} label={label} text={text} details={details} required={kind === "bocw_card" && registered} />
                {kind !== "bocw_card" && <label className="check-line"><input type="checkbox" name={`doc_${kind}`} value="true" /> {documents.received}</label>}
              </>
            )}
          </div>
        ))}
      </div>

      <h2>{fee.title}</h2>
      <p className="muted">{fee.hint}</p>
      <ul className="fee-info">{fee.info.map((line) => <li key={line}>{line}</li>)}</ul>
      <div className="form-grid">
        <div className="field">
          <label htmlFor="fee_mode">{fee.mode}</label>
          <select id="fee_mode" name="fee_mode" className="input" value={mode} onChange={(e) => setMode(e.target.value)}>
            <option value="">{fee.none}</option>
            <option value="cash">{fee.cash}</option>
            <option value="upi">{fee.upi}</option>
          </select>
        </div>
        {mode && (
          <>
            <div className="field">
              <label htmlFor="fee_amount">{fee.amount}<span className="req" aria-hidden="true"> *</span></label>
              <input id="fee_amount" name="fee_amount" type="number" className="input" required min={1} max={100000} step="0.01" defaultValue={fee.defaultAmount} />
            </div>
            <div className="field">
              <label htmlFor="fee_reference">{mode === "upi" ? fee.referenceUpi : fee.referenceCash}<span className="req" aria-hidden="true"> *</span></label>
              <input id="fee_reference" name="fee_reference" className="input" required minLength={3} maxLength={60} autoComplete="off" />
            </div>
          </>
        )}
      </div>
    </div>
  );
}
