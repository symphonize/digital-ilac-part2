"use client";
// The referral form asks for what the chosen pathway needs.
import { useState } from "react";

const EXTRA: Record<string, [name: string, type: string][]> = {
  continuation: [["x_school", "text"], ["x_class", "text"], ["x_re_entry_on", "date"]],
  vocational_technical: [["x_trade", "text"], ["x_duration", "text"]],
  higher: [["x_admission_cycle", "text"], ["x_entrance_exam", "text"]],
  residential: [["x_hostel", "text"], ["x_stay_from", "date"], ["x_distance", "text"]],
  competitive_digital: [["x_exam", "text"], ["x_platform", "text"], ["x_exam_on", "date"]],
};

export function PathwayFields({ options, schemes, initial, labels: l }: { options: [string, string][]; schemes: string[]; initial?: string | null; labels: Record<string, string> }) {
  const [choice, setChoice] = useState(initial ?? "");
  const money = choice === "scholarship";
  const field = (name: string, label: string, props: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <div className="field" key={name}><label htmlFor={`pw-${name}`}>{label}{props.required && " *"}</label><input id={`pw-${name}`} name={name} className="input" maxLength={200} {...props} /></div>
  );
  return (
    <>
      <div className="field"><label htmlFor="pw-choice">{l.pathway} *</label>
        <select id="pw-choice" className="input" required value={choice} onChange={(e) => setChoice(e.target.value)}><option value="">—</option>{options.map(([k, x]) => <option key={k} value={k}>{x}</option>)}</select></div>
      {money || choice === "apprenticeship" ? <input type="hidden" name="kind" value={choice} /> : <input type="hidden" name="pathway" value={choice} />}
      {money && <div className="field"><label htmlFor="pw-scheme">{l.scheme} *</label><input id="pw-scheme" name="scheme" className="input" required list="pw-schemes" maxLength={150} autoComplete="off" /><datalist id="pw-schemes">{schemes.map((s) => <option key={s} value={s} />)}</datalist></div>}
      {field("institution", money ? l.authority : l.institution, { required: true, minLength: 3, maxLength: 150 })}
      {field("programme", money ? l.assistance : l.programme, { required: true, minLength: 2, maxLength: 150 })}
      {(EXTRA[choice] ?? []).map(([name, type]) => field(name, l[name], { type }))}
    </>
  );
}
