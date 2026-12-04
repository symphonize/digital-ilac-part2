"use client";
// A text box that searches as you type; a suggestion is chosen by pressing it or with the arrow keys and Enter.
import { useId, useState } from "react";

export type ComboOption = { value: string; note?: string; search: string };

export function Combo({ label, value, options, onText, onPick, placeholder, none, name, optional }: {
  label: string; value: string; options: ComboOption[]; onText: (text: string) => void; onPick: (o: ComboOption) => void; placeholder: string; none: string; name: string; optional?: boolean;
}) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const [typed, setTyped] = useState(false);
  const [at, setAt] = useState(0);
  const needle = typed ? value.trim().toLowerCase() : "";
  const shown = options.filter((o) => o.search.toLowerCase().includes(needle)).slice(0, 60);
  const pick = (o: ComboOption) => { onPick(o); setOpen(false); setTyped(false); };
  return (
    <div className="field combo">
      <label htmlFor={id}>{label}{!optional && " *"}</label>
      <input id={id} name={name} className="input" required={!optional} value={value} placeholder={placeholder} autoComplete="off" maxLength={150}
        role="combobox" aria-expanded={open} aria-controls={`${id}-list`} aria-autocomplete="list"
        onFocus={() => setOpen(true)} onBlur={() => { setOpen(false); setTyped(false); }}
        onChange={(e) => { onText(e.target.value); setOpen(true); setTyped(true); setAt(0); }}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown") { e.preventDefault(); setOpen(true); setAt((n) => Math.min(n + 1, shown.length - 1)); }
          else if (e.key === "ArrowUp") { e.preventDefault(); setAt((n) => Math.max(n - 1, 0)); }
          else if (e.key === "Enter" && open && shown[at]) { e.preventDefault(); pick(shown[at]); }
          else if (e.key === "Escape") setOpen(false);
        }} />
      {open && (
        <ul className="combo-list" id={`${id}-list`} role="listbox">
          {shown.length === 0 && <li className="none">{none}</li>}
          {shown.map((o, i) => (
            <li key={`${o.value}-${o.note}`} role="option" aria-selected={i === at}>
              {/* pressed before the box loses focus */}
              <button type="button" tabIndex={-1} className={i === at ? "on" : undefined} onMouseDown={(e) => { e.preventDefault(); pick(o); }}>{o.value}{o.note && <small>{o.note}</small>}</button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
