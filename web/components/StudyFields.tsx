"use client";
// What a family member is studying. The school or college is asked only of someone who studies or has studied.
import { useState } from "react";
import { EducationPick } from "./EducationPick";

export type Study = Partial<Record<"study_status" | "study_institution" | "study_type" | "study_place" | "study_year" | "study_medium" | "study_roll", string>>;

export const STUDY_STATUS = ["studying", "completed", "discontinued", "never"];
export const STUDY_TYPES = ["government", "aided", "private", "residential"];
export const MEDIUMS = ["telugu", "english", "urdu", "other_medium"];

export function StudyFields({ id, education, study = {}, labels: l, onChange }: { id: string; education?: string | null; study?: Study; labels: Record<string, string>; onChange?: (name: string, value: string) => void }) {
  const [status, setStatus] = useState(study.study_status ?? "");
  const studies = status !== "" && status !== "never";
  const text = (name: keyof Study, required = false, max = 150) => (
    <div className="field"><label htmlFor={`${id}-${name}`}>{l[name]}{required && " *"}</label>
      <input id={`${id}-${name}`} name={name} className="input" maxLength={max} required={required} defaultValue={study[name] ?? ""} onChange={(e) => onChange?.(name, e.target.value)} /></div>
  );
  const choice = (name: keyof Study, options: string[]) => (
    <div className="field"><label htmlFor={`${id}-${name}`}>{l[name]}</label>
      <select id={`${id}-${name}`} name={name} className="input" defaultValue={study[name] ?? ""} onChange={(e) => onChange?.(name, e.target.value)}><option value="">—</option>{options.map((o) => <option key={o} value={o}>{l[o]}</option>)}</select></div>
  );
  return (
    <fieldset className="study">
      <legend>{l.title}</legend>
      <div className="form-grid">
        <div className="field"><label htmlFor={`${id}-study_status`}>{l.study_status} *</label>
          <select id={`${id}-study_status`} name="study_status" className="input" required value={status} onChange={(e) => { setStatus(e.target.value); onChange?.("study_status", e.target.value); }}><option value="">—</option>{STUDY_STATUS.map((o) => <option key={o} value={o}>{l[o]}</option>)}</select></div>
        {studies && (
          <>
            <EducationPick name="education" label={l.education} defaultValue={education ?? ""} placeholder={l.educationHint} none={l.educationOther} />
            {text("study_institution", true)}
            {choice("study_type", STUDY_TYPES)}
            {text("study_place", false, 100)}
            {text("study_year", false, 20)}
            {choice("study_medium", MEDIUMS)}
            {text("study_roll", false, 40)}
          </>
        )}
      </div>
    </fieldset>
  );
}
