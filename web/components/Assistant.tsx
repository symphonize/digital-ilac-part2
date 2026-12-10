"use client";
import Link from "next/link";
import { useState } from "react";

type Source = { number: number; id: string; reference: string; title_en: string; title_te: string | null; version: number; section: string; effective_date: string; valid_until?: string | null; district?: string | null; body_en: string; body_te: string | null };
type Event = { type: string; reason?: string; reference?: string; route?: string; mode?: string; draft?: boolean; text?: string; citation?: number; language?: string; route_en?: string; route_te?: string | null; number?: number };
export type AssistantLabels = Record<string, string>;

/** Asks a question and shows the answer as it is released, with each part tied to its source. */
export function Assistant({ labels: l, language, citePath }: { labels: AssistantLabels; language: "en" | "te"; citePath: string }) {
  const [question, setQuestion] = useState("");
  const [answerIn, setAnswerIn] = useState(language);
  const [slow, setSlow] = useState(false);
  const [events, setEvents] = useState<Event[]>([]);
  const [busy, setBusy] = useState(false);
  const [unavailable, setUnavailable] = useState(false);

  async function ask(event: React.FormEvent) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setEvents([]);
    setUnavailable(false);
    try {
      const res = await fetch("/assistant/ask", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ question, language: answerIn, slow }) });
      if (!res.ok || !res.body) throw new Error("unavailable");
      const reader = res.body.pipeThrough(new TextDecoderStream()).getReader();
      let pending = "";
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        const lines = (pending + value).split("\n");
        pending = lines.pop()!;
        const next = lines.filter(Boolean).map((x) => JSON.parse(x) as Event);
        // A withheld answer is removed from the screen, not only cut short.
        setEvents((old) => (next.some((e) => e.type === "withheld") ? [...old.filter((e) => e.type === "start"), ...next] : [...old, ...next]));
      }
    } catch {
      setUnavailable(true);
    }
    setBusy(false);
  }

  const of = (type: string) => events.filter((e) => e.type === type);
  const start = of("start")[0];
  const parts = of("part");
  const sources = of("citation") as unknown as Source[];
  const stopped = of("denied")[0] ?? of("withheld")[0];
  const blocked = of("blocked")[0];
  const referral = of("referral")[0];
  const te = answerIn === "te";
  return (
    <>
      <form className="panel" onSubmit={ask}>
        <div className="field wide">
          <label htmlFor="question">{l.question}</label>
          <textarea id="question" className="input" required minLength={3} maxLength={500} rows={2} value={question} onChange={(e) => setQuestion(e.target.value)} />
        </div>
        <div className="toolbar">
          <div className="field">
            <label htmlFor="answer-in">{l.answerIn}</label>
            <select id="answer-in" className="input" value={answerIn} onChange={(e) => setAnswerIn(e.target.value as "en" | "te")}>
              <option value="en">English</option>
              <option value="te">తెలుగు</option>
            </select>
          </div>
          <label className="checks">
            <input type="checkbox" checked={slow} onChange={(e) => setSlow(e.target.checked)} />{" "}
            {te ? "నెమ్మది ప్రసారం (డెమో)" : "Slow stream (demo)"}
          </label>
          <button className="btn btn-main" disabled={busy}>{busy ? l.answering : l.ask}</button>
        </div>
      </form>
      <div aria-live="polite">
        {unavailable && <p className="notice notice-error" role="alert">{l.unavailable}</p>}
        {blocked && <p className="notice notice-error">{l.blocked} <span className="mono">{blocked.reference}</span></p>}
        {stopped && <p className="notice notice-error">{l[`stop_${stopped.reason}`] ?? l.stop_not_permitted} {stopped.reference && <span className="mono">{stopped.reference}</span>}</p>}
        {of("unsupported").length > 0 && <p className="notice">{l.unsupported} <Link href="/referral-and-service-timeline">{l.createReferral}</Link></p>}
        {of("warning").map((w) => <p key={w.reference} className="notice">{l.warning} [{w.citation}] <span className="mono">{w.reference}</span></p>)}
        {parts.length > 0 && (
          <section className="panel">
            <div className="card-head">
              <h2>{start?.draft ? l.draft : l.answer}</h2>
              <span><span className="chip chip-info">{start?.route === "exact" ? l.routeExact : l.routeSearch}</span> <span className="chip chip-plain">{start?.mode === "composed" ? l.composed : l.quoted}</span></span>
            </div>
            {start?.draft && <p className="muted">{l.draftNote}</p>}
            {parts.map((p, i) => <p key={i} lang={p.language}>{p.text} <a href={`#source-${p.citation}`}>[{p.citation}]</a></p>)}
            {referral && <p className="muted">{l.referTo}: {(te && referral.route_te) || referral.route_en}</p>}
          </section>
        )}
        {sources.length > 0 && (
          <>
            <h2>{l.sources}</h2>
            <ol className="stack">
              {sources.map((s) => (
                <li key={s.id} id={`source-${s.number}`} className="panel">
                  <div className="card-head"><h3>[{s.number}] {(te && s.title_te) || s.title_en}</h3><Link className="btn btn-small" href={`${citePath}?cite=${s.id}`}>{l.openSource}</Link></div>
                  <p className="muted"><span className="mono">{s.reference}</span> · {l.version} {s.version} · {l.section} {s.section} · {l.effective} {s.effective_date}{s.valid_until && ` · ${l.expires} ${s.valid_until}`}{s.district && ` · ${s.district}`}</p>
                  <p>{(te && s.body_te) || s.body_en}</p>
                </li>
              ))}
            </ol>
          </>
        )}
      </div>
    </>
  );
}
