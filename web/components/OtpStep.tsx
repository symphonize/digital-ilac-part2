"use client";
// The officer sends a code for the worker's mobile, the code is filled in, verified, and only then can the request go.
import { CheckCircle2, Send, ShieldCheck } from "lucide-react";
import { useState, useTransition } from "react";
import { checkCode, sendCode } from "@/app/(app)/otp";

export function OtpStep({ member, labels: l, children }: { member: string; labels: Record<string, string>; children: React.ReactNode }) {
  const [code, setCode] = useState("");
  const [state, setState] = useState<"idle" | "sent" | "verified" | "wrong">("idle");
  const [busy, start] = useTransition();
  return (
    <div className="otp">
      <p className="otp-mobile">{l.mobile}</p>
      <div className="otp-row">
        <button type="button" className="btn" disabled={busy || state === "verified"} onClick={() => start(async () => { setCode(await sendCode(member)); setState("sent"); })}><Send aria-hidden="true" /> {state === "idle" ? l.send : l.resend}</button>
        <input name="otp" className="input" inputMode="numeric" maxLength={6} required placeholder={l.enter} aria-label={l.enter} value={code} readOnly={state === "verified"} onChange={(e) => { setCode(e.target.value.replace(/\D/g, "")); setState("sent"); }} />
        {state === "verified"
          ? <span className="upload-state done"><CheckCircle2 aria-hidden="true" />{l.verified}</span>
          : <button type="button" className="btn btn-main" disabled={busy || code.length !== 6} onClick={() => start(async () => setState((await checkCode(member, code)) ? "verified" : "wrong"))}><ShieldCheck aria-hidden="true" /> {l.verify}</button>}
      </div>
      {state === "sent" && <p className="muted">{l.filled}</p>}
      {state === "wrong" && <p className="notice notice-error" role="alert">{l.wrong}</p>}
      {state === "verified" ? children : <p className="muted">{l.first}</p>}
    </div>
  );
}
