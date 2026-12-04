"use client";
import { BadgeCheck, Clock3, RefreshCw, SearchX } from "lucide-react";
import { useCallback, useEffect, useState, useTransition } from "react";
import { type Answer, checkStatus, newCaptcha, type Status } from "./actions";

const SEARCH = {
  mobile: { maxLength: 10, pattern: "[6-9][0-9]{9}", inputMode: "numeric" },
  registration: { maxLength: 60, minLength: 6, inputMode: "text" },
  aadhaar: { maxLength: 12, pattern: "[0-9]{12}", inputMode: "numeric" },
} as const;
type By = keyof typeof SEARCH;

export function StatusForm({ labels: l, locale }: { labels: Record<string, string>; locale: string }) {
  const [by, setBy] = useState<By>("mobile");
  const [value, setValue] = useState("");
  const [captcha, setCaptcha] = useState("");
  const [typed, setTyped] = useState("");
  const [answer, setAnswer] = useState<Answer | null>(null);
  const [pending, start] = useTransition();
  const refresh = useCallback(() => { setTyped(""); void newCaptcha().then(setCaptcha); }, []);
  useEffect(refresh, [refresh]);
  const date = (v?: string | null) => (v ? new Intl.DateTimeFormat(locale === "te" ? "te-IN" : "en-GB", { day: "2-digit", month: "short", year: "numeric", timeZone: "Asia/Kolkata" }).format(new Date(v)) : "—");
  const found = answer && "found" in answer ? answer.found : null;
  const field = SEARCH[by];

  return (
    <div className="lookup">
      <form className="lookup-card" onSubmit={(e) => {
        e.preventDefault();
        setAnswer(null);
        start(async () => { setAnswer(await checkStatus(by, value, typed)); refresh(); });
      }}>
        <p className="lookup-dept">{l.department}</p>
        <fieldset className="lookup-by">
          <legend>{l.search}</legend>
          {(Object.keys(SEARCH) as By[]).map((k) => (
            <label key={k} className={by === k ? "on" : undefined}>
              <input type="radio" name="by" value={k} className="sr-only" checked={by === k} onChange={() => { setBy(k); setValue(""); setAnswer(null); }} />
              <span>{l[`by_${k}`]}</span>
            </label>
          ))}
        </fieldset>
        <div className="lookup-value">
          <label htmlFor="value">{l[`by_${by}`]}</label>
          <input key={by} id="value" name="value" required autoComplete="off" placeholder={l[`hint_${by}`]} value={value} {...field}
            onChange={(e) => setValue(field.inputMode === "numeric" ? e.target.value.replace(/\D/g, "") : e.target.value)} />
        </div>
        <div className="lookup-captcha">
          <label htmlFor="captcha">{l.captcha}</label>
          <div>
            <span className="captcha-code" aria-label={l.captchaCode}>{captcha.split("").map((d, i) => <b key={i}>{d}</b>)}</span>
            <button type="button" className="captcha-new" onClick={refresh} aria-label={l.captchaNew}><RefreshCw aria-hidden="true" /></button>
            <input id="captcha" required inputMode="numeric" maxLength={6} autoComplete="off" placeholder={l.captchaHint} value={typed} onChange={(e) => setTyped(e.target.value.replace(/\D/g, ""))} />
          </div>
        </div>
        <button className="lookup-go" disabled={pending}>{pending ? l.checking : l.check}</button>
      </form>

      <div aria-live="polite" className="lookup-result">
        {answer && "problem" in answer && <p className="status-note" role="alert">{l[answer.problem]}</p>}
        {answer && "found" in answer && !found && (
          <div className="result-none"><SearchX aria-hidden="true" /><div><strong>{l.none}</strong><p>{l.noneHelp}</p></div></div>
        )}
        {found && <Result found={found} l={l} date={date} />}
      </div>
    </div>
  );
}

/** A registration with the manual's nine fields, or the application that is still being dealt with. */
function Result({ found, l, date }: { found: Status; l: Record<string, string>; date: (v?: string | null) => string }) {
  const registered = found.status === "registered";
  const office = found.office && `${registered ? l.officePrefix : "ILAC"} ${found.office}`;
  const cells: [string, string | null | undefined][] = registered
    ? [[l.name, found.name], [l.regNo, found.reg_no], [l.aadhaar, found.aadhaar], [l.father, found.father], [l.trade, found.trade],
       [l.regDate, date(found.reg_date)], [l.validUntil, date(found.valid_until)], [l.district, found.district], [l.office, office]]
    : [[l.name, found.name], [l.applicationNo, found.application_no], [l.trade, found.trade], [l.appliedOn, date(found.applied_on)], [l.district, found.district], [l.centre, office]];
  const expired = registered && !!found.valid_until && new Date(found.valid_until) < new Date();
  const tone = registered ? (expired ? "bad" : "ok") : found.status === "rejected" ? "bad" : "wait";
  const title = registered ? (expired ? l.state_expired : l.state_registered) : l[`state_${found.status}`];
  const Badge = tone === "ok" ? BadgeCheck : tone === "wait" ? Clock3 : SearchX;
  return (
    <section className={`result result-${tone}`}>
      <header><Badge aria-hidden="true" /><h2>{title}</h2></header>
      <dl>{cells.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v || "—"}</dd></div>)}</dl>
    </section>
  );
}
