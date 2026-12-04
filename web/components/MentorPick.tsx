"use client";
// Approved counsellors and mentors, narrowed by what the dependent needs and when the meeting is.
import { useState } from "react";

export type Mentor = { name: string; kind: string; expertise: string[]; days: number[]; hours: string; approved: boolean; booked: number };

export function MentorPick({ id, mentors, pathways, min, labels: l }: { id: string; mentors: Mentor[]; pathways: [string, string][]; min: string; labels: Record<string, string> }) {
  const [need, setNeed] = useState("");
  const [at, setAt] = useState("");
  const [chosen, setChosen] = useState("");
  const weekday = at ? ((new Date(`${at.slice(0, 10)}T12:00:00Z`).getUTCDay() + 6) % 7) + 1 : 0;
  const shown = mentors.filter((m) => m.approved && (!need || m.expertise.includes(need)));
  const name = (k: string) => pathways.find(([key]) => key === k)?.[1] ?? l[`x_${k}`] ?? k;
  return (
    <div className="mentor-pick">
      <div className="form-grid">
        <div className="field"><label htmlFor={`need-${id}`}>{l.need} *</label>
          <select id={`need-${id}`} className="input" required value={need} onChange={(e) => { setNeed(e.target.value); setChosen(""); }}><option value="">—</option>{pathways.map(([k, x]) => <option key={k} value={k}>{x}</option>)}</select></div>
        <div className="field"><label htmlFor={`at-${id}`}>{l.dateTime} *</label>
          <input id={`at-${id}`} name="starts_at" type="datetime-local" className="input" required min={min} value={at} onChange={(e) => { setAt(e.target.value); setChosen(""); }} /></div>
      </div>
      <fieldset>
        <legend>{l.choose} *</legend>
        {shown.length === 0 && <p className="notice">{l.noMentor}</p>}
        {shown.map((m) => {
          const free = !weekday || m.days.includes(weekday);
          return (
            <label key={m.name} className={`mentor${chosen === m.name ? " on" : ""}${free ? "" : " off"}`}>
              <input type="radio" name="counsellor" value={m.name} required disabled={!free} checked={chosen === m.name} onChange={() => setChosen(m.name)} />
              <span><strong>{m.name}</strong> · {l[`kind_${m.kind}`]}<br /><span className="muted">{m.expertise.map(name).join(", ")}</span><br /><span className="muted">{m.days.map((d) => l[`day${d}`]).join(" ")} · {m.hours} · {l.booked.replace("{n}", String(m.booked))}</span></span>
              <span className={free ? "chip chip-ok" : "chip chip-bad"}>{free ? l.available : l.unavailable}</span>
            </label>
          );
        })}
      </fieldset>
    </div>
  );
}
