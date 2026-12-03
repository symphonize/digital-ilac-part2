"use client";
// Renewal: years and declaration, then the fee, then the application goes to the Assistant Labour Officer.
import { useState } from "react";
import { fee } from "@/lib/bocw-form";
import { PayFlow } from "./PayFlow";
import { useBocwSubmit } from "./useBocwSubmit";

export function RenewPay({ labels: l, personId, payer, years: allowed, yearsLabel }: { labels: Record<string, string>; personId: string; payer: string; years: number[]; yearsLabel: string }) {
  const [years, setYears] = useState(String(allowed[0]));
  const [agreed, setAgreed] = useState(false);
  const [paying, setPaying] = useState(false);
  const { send, pending, error } = useBocwSubmit();
  const amount = fee(Number(years), true);

  if (paying) {
    return (
      <>
        <PayFlow labels={l} amount={amount} payer={payer} lines={[[`${l.lineYears} × ${years}`, amount]]} sending={pending} failed={!!error} onBack={() => setPaying(false)}
          onPaid={(mode) => { const data = new FormData(); Object.entries({ _action: "renew_registration", person_id: personId, years, payment_mode: mode, declaration_accepted: "true" }).forEach(([k, v]) => data.set(k, v)); send(data); }} />
        {error && <p className="notice notice-error" role="alert">{error}</p>}
      </>
    );
  }
  return (
    <form onSubmit={(e) => { e.preventDefault(); setPaying(true); }}>
      <div className="form-grid">
        <label className="field"><span>{yearsLabel} *</span><select name="years" className="input" value={years} onChange={(e) => setYears(e.target.value)}>{allowed.map((n) => <option key={n} value={n}>{n} — ₹{fee(n, true)}</option>)}</select></label>
      </div>
      <div className="declaration"><p lang="en">{l.declarationEn}</p><p lang="te">{l.declarationTe}</p></div>
      <label className="check-line"><input type="checkbox" name="declaration_accepted" value="true" required checked={agreed} onChange={(e) => setAgreed(e.target.checked)} /> {l.declarationAccept} *</label>
      <button className="btn btn-main">{l.proceedPay.replace("{amount}", `₹${amount}`)}</button>
    </form>
  );
}
