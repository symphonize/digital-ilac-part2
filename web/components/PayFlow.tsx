"use client";
// The fee, step by step: choose a method, pay, see it paid, and move on. No money moves from this screen,
// so the code shown carries only the order's words and cannot start a payment in any app.
import { ArrowLeft, Building2, CreditCard, Landmark, QrCode, ShieldCheck } from "lucide-react";
import QRCode from "qrcode";
import { useCallback, useEffect, useRef, useState } from "react";

const BANKS = ["State Bank of India", "Union Bank of India", "Indian Bank", "Canara Bank", "Andhra Pragathi Grameena Bank"];
const METHODS = [["upi", QrCode], ["card", CreditCard], ["netbanking", Landmark]] as const;
type Mode = (typeof METHODS)[number][0];
const SCAN_MS = 2000;
const DONE_MS = 1800;

type Props = {
  labels: Record<string, string>;
  amount: number;
  payer: string;
  lines: [label: string, rupees: number][];
  /** Called once the fee shows as paid; sends the application. */
  onPaid: (mode: Mode) => void;
  onBack: () => void;
  sending: boolean;
  failed: boolean;
};

export function PayFlow({ labels: l, amount, payer, lines, onPaid, onBack, sending, failed }: Props) {
  const [mode, setMode] = useState<Mode | null>(null);
  const [phase, setPhase] = useState<"choose" | "waiting" | "paid">("choose");
  const [code, setCode] = useState("");
  const [bank, setBank] = useState("");
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const stop = useCallback(() => { timers.current.forEach(clearTimeout); timers.current = []; }, []);
  useEffect(() => stop, [stop]);
  const rupees = (n: number) => `₹${n}`;
  const fill = (key: string) => l[key].replace("{amount}", rupees(amount));

  /** Waits as a gateway would, shows the fee as paid, then moves on by itself. */
  function wait(chosen: Mode) {
    setPhase("waiting");
    timers.current.push(setTimeout(() => {
      setPhase("paid");
      timers.current.push(setTimeout(() => onPaid(chosen), DONE_MS));
    }, SCAN_MS));
  }

  function choose(next: Mode) {
    stop(); setMode(next); setPhase("choose");
    if (next === "upi") {
      void QRCode.toString(`ILAC registration fee ${rupees(amount)} for ${payer}`, { type: "svg", margin: 1, color: { dark: "#16224d" } }).then(setCode);
      wait(next);
    }
  }

  return (
    <div className="pay">
      <aside className="pay-order">
        <h2>{l.orderTitle}</h2>
        <p className="pay-payer">{payer}</p>
        <dl>{lines.map(([k, n]) => <div key={k}><dt>{k}</dt><dd>{rupees(n)}</dd></div>)}</dl>
        <p className="pay-total"><span>{l.amount}</span><strong>{rupees(amount)}</strong></p>
        <p className="pay-note"><ShieldCheck aria-hidden="true" />{l.paymentNote}</p>
      </aside>

      <div className="pay-main">
        {phase !== "paid" && (
          <>
            <h2>{l.payChoose}</h2>
            <div className="pay-methods" role="radiogroup" aria-label={l.payChoose}>
              {METHODS.map(([key, Icon]) => (
                <button key={key} type="button" role="radio" aria-checked={mode === key} onClick={() => choose(key)}>
                  <Icon aria-hidden="true" /><span>{l[`opt_${key}`]}</span>
                </button>
              ))}
            </div>
          </>
        )}

        <div className="pay-stage" aria-live="polite">
          {!mode && <p className="muted">{l.payPick}</p>}

          {mode === "upi" && phase !== "paid" && (
            <div className="pay-qr">
              <div className="pay-qr-frame"><div dangerouslySetInnerHTML={{ __html: code }} role="img" aria-label={l.payScan} /><span className="pay-beam" aria-hidden="true" /></div>
              <p><strong>{l.payScan}</strong></p>
              <p className="pay-waiting"><span className="spinner" aria-hidden="true" />{l.payWaiting}</p>
            </div>
          )}

          {mode === "card" && phase === "choose" && (
            <div className="pay-panel">
              <CreditCard aria-hidden="true" />
              <p>{l.payCardHint}</p>
              <button type="button" className="btn btn-main" onClick={() => wait("card")}>{fill("payConfirm")}</button>
            </div>
          )}

          {mode === "netbanking" && phase === "choose" && (
            <div className="pay-panel">
              <Building2 aria-hidden="true" />
              <label className="field"><span>{l.payBank}</span>
                <select className="input" value={bank} onChange={(e) => setBank(e.target.value)}>
                  <option value="">—</option>
                  {BANKS.map((b) => <option key={b}>{b}</option>)}
                </select>
              </label>
              <button type="button" className="btn btn-main" disabled={!bank} onClick={() => wait("netbanking")}>{fill("payConfirm")}</button>
            </div>
          )}

          {mode && mode !== "upi" && phase === "waiting" && <p className="pay-waiting"><span className="spinner" aria-hidden="true" />{l.payProcessing}</p>}

          {phase === "paid" && (
            <div className="pay-done">
              <svg viewBox="0 0 80 80" aria-hidden="true"><circle cx="40" cy="40" r="36" /><path d="M23 41 l12 12 l23 -25" /></svg>
              <p className="pay-done-amount">{fill("payDone")}</p>
              {failed ? <button type="button" className="btn btn-main" onClick={() => onPaid(mode!)}>{l.payRetry}</button>
                : <p className="pay-waiting"><span className="spinner" aria-hidden="true" />{l.payNext}</p>}
            </div>
          )}
        </div>

        {phase !== "paid" && !sending && <button type="button" className="link-button pay-back" onClick={() => { stop(); onBack(); }}><ArrowLeft aria-hidden="true" />{l.payBackLink}</button>}
      </div>
    </div>
  );
}
