"use client";
// Choose a worker by typing part of the name, ILAC number or occupation; the matches appear under the box.
import { useState } from "react";

export type Pick = { id: string; name: string; ref: string; extra?: string };

export function WorkerPick({ name, id, label, options, placeholder, none }: { name: string; id: string; label: string; options: Pick[]; placeholder: string; none: string }) {
  const [text, setText] = useState("");
  const [chosen, setChosen] = useState<Pick | null>(null);
  const needle = text.trim().toLowerCase();
  const matches = chosen ? [] : options.filter((o) => !needle || `${o.name} ${o.ref} ${o.extra ?? ""}`.toLowerCase().includes(needle)).slice(0, 8);
  return (
    <div className="field check-pick">
      <label htmlFor={id}>{label}<span className="req" aria-hidden="true"> *</span></label>
      <input id={id} className="input" value={chosen ? `${chosen.name} · ${chosen.ref}` : text} placeholder={placeholder} autoComplete="off" role="combobox" aria-expanded={matches.length > 0} aria-controls={`${id}-list`}
        onChange={(e) => { setChosen(null); setText(e.target.value); }} />
      <input type="hidden" name={name} value={chosen?.id ?? ""} />
      <input className="sr-only" tabIndex={-1} aria-hidden="true" required value={chosen?.id ?? ""} onChange={() => {}} />
      {!chosen && (
        <ul id={`${id}-list`} className="pick-list" role="listbox">
          {matches.length === 0 && <li className="muted">{none}</li>}
          {matches.map((o) => (
            <li key={o.id} role="option" aria-selected="false">
              <button type="button" className="pick-option" onClick={() => setChosen(o)}><strong>{o.name}</strong> <span className="mono muted">{o.ref}</span>{o.extra && <span className="muted"> · {o.extra}</span>}</button>
            </li>
          ))}
        </ul>
      )}
      {chosen && <button type="button" className="link-button" onClick={() => { setChosen(null); setText(""); }}>×</button>}
    </div>
  );
}
