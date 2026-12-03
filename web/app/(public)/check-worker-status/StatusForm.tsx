"use client";
import { RefreshCw, Search } from "lucide-react";
import { useCallback, useEffect, useState, useTransition } from "react";
import { type Answer, checkStatus, newCaptcha } from "./actions";

const SEARCH = { registration: { maxLength: 60, minLength: 6 }, mobile: { maxLength: 10, pattern: "[6-9][0-9]{9}", inputMode: "numeric" }, aadhaar: { maxLength: 12, pattern: "[0-9]{12}", inputMode: "numeric" } } as const;
type By = keyof typeof SEARCH;

export function StatusForm({ labels: l, locale }: { labels: Record<string, string>; locale: string }) {
  const [by, setBy] = useState<By | "">("");
  const [captcha, setCaptcha] = useState("");
  const [typed, setTyped] = useState("");
  const [answer, setAnswer] = useState<Answer | null>(null);
  const [pending, start] = useTransition();
  const refresh = useCallback(() => { setTyped(""); void newCaptcha().then(setCaptcha); }, []);
  useEffect(refresh, [refresh]);
  const date = (v: string | null) => (v ? new Intl.DateTimeFormat(locale === "te" ? "te-IN" : "en-GB", { day: "2-digit", month: "2-digit", year: "numeric", timeZone: "Asia/Kolkata" }).format(new Date(v)) : "—");
  const found = answer && "found" in answer ? answer.found : null;
  const cells: [string, string | null][] = found ? [
    [l.name, found.name], [l.regNo, found.reg_no], [l.aadhaar, found.aadhaar], [l.father, found.father],
    [l.trade, found.trade], [l.regDate, date(found.reg_date)], [l.validUntil, date(found.valid_until)], [l.district, found.district],
    [l.office, found.office && `${l.officePrefix} ${found.office}`],
  ] : [];
  return (
    <div className="stack">
      <form className="status-card" onSubmit={(e) => {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        setAnswer(null);
        start(async () => { setAnswer(await checkStatus(by, String(data.get("value")), typed)); refresh(); });
      }}>
        <h2>{l.department}</h2>
        <div className="status-fields">
          <div className="field">
            <label htmlFor="by">{l.search} <span aria-hidden="true" className="req">*</span></label>
            <select id="by" className="input" required value={by} onChange={(e) => { setBy(e.target.value as By | ""); setAnswer(null); }}>
              <option value="">{l.select}</option>
              {(Object.keys(SEARCH) as By[]).map((k) => <option key={k} value={k}>{l[`by_${k}`]}</option>)}
            </select>
          </div>
          {by && (
            <div className="field">
              <label htmlFor="value">{l[`by_${by}`]} <span aria-hidden="true" className="req">*</span></label>
              <input key={by} id="value" name="value" className="input" required autoComplete="off" {...SEARCH[by]} />
            </div>
          )}
          <div className="field">
            <label htmlFor="captcha">{l.captcha} <span aria-hidden="true" className="req">*</span></label>
            <div className="captcha">
              <input id="captcha" className="input" required inputMode="numeric" maxLength={6} autoComplete="off" value={typed} onChange={(e) => setTyped(e.target.value)} />
              <span className="captcha-code" aria-label={l.captchaCode}>{captcha.split("").map((d, i) => <b key={i}>{d}</b>)}</span>
              <button type="button" className="captcha-new" onClick={refresh} aria-label={l.captchaNew}><RefreshCw aria-hidden="true" /></button>
            </div>
          </div>
        </div>
        <button className="btn btn-primary" disabled={pending || !by}><Search aria-hidden="true" /> {pending ? l.checking : l.check}</button>
      </form>
      <div aria-live="polite">
        {answer && "problem" in answer && <p className="status-note">{l[answer.problem]}</p>}
        {answer && "found" in answer && !found && <p className="status-note">{l.none}</p>}
        {found && (
          <section className="status-card">
            <h2>{l.details}</h2>
            <dl className="status-table">{cells.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v || "—"}</dd></div>)}</dl>
          </section>
        )}
      </div>
    </div>
  );
}
