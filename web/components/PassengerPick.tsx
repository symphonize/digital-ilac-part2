"use client";
// Add passengers by typing part of a name, ILAC number or occupation. Chosen workers appear as a list that can be edited.
import { useState } from "react";
import type { Pick } from "./WorkerPick";

export function PassengerPick({ name, label, options, initial, placeholder, none, remove, count }: {
  name: string; label: string; options: Pick[]; initial: string[]; placeholder: string; none: string; remove: string; count: string;
}) {
  const [chosen, setChosen] = useState<string[]>(initial);
  const [text, setText] = useState("");
  const needle = text.trim().toLowerCase();
  const picked = chosen.map((id) => options.find((o) => o.id === id)).filter((o): o is Pick => !!o);
  const matches = needle ? options.filter((o) => !chosen.includes(o.id) && `${o.name} ${o.ref} ${o.extra ?? ""}`.toLowerCase().includes(needle)).slice(0, 8) : [];
  return (
    <div className="field wide check-pick">
      <label htmlFor={`${name}-search`}>{label} <span className="muted">({count.replace("{n}", String(picked.length))})</span></label>
      <input id={`${name}-search`} className="input" value={text} placeholder={placeholder} autoComplete="off" onChange={(e) => setText(e.target.value)} />
      {needle && (
        <ul className="pick-list" role="listbox">
          {matches.length === 0 && <li className="muted">{none}</li>}
          {matches.map((o) => (
            <li key={o.id} role="option" aria-selected="false">
              <button type="button" className="pick-option" onClick={() => { setChosen([...chosen, o.id]); setText(""); }}>
                <strong>{o.name}</strong> <span className="mono muted">{o.ref}</span>{o.extra && <span className="muted"> · {o.extra}</span>}
              </button>
            </li>
          ))}
        </ul>
      )}
      <ul className="rows chosen">
        {picked.map((o) => (
          <li key={o.id}>
            <input type="hidden" name={name} value={o.id} />
            <span><strong>{o.name}</strong> <span className="mono muted">{o.ref}</span></span>
            <button type="button" className="btn btn-small" onClick={() => setChosen(chosen.filter((id) => id !== o.id))}>{remove}</button>
          </li>
        ))}
      </ul>
      <input className="sr-only" tabIndex={-1} aria-hidden="true" required value={picked.length ? "1" : ""} onChange={() => {}} />
    </div>
  );
}
