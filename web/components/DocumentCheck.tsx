"use client";
// The documents on file are opened first; only then can age and relationship be marked as checked.
import { CheckCircle2, Eye } from "lucide-react";
import { useState } from "react";

export function DocumentCheck({ documents, checked, labels: l }: { documents: { key: string; label: string; href: string }[]; checked: boolean; labels: Record<string, string> }) {
  const [seen, setSeen] = useState<string[]>([]);
  const ready = checked || seen.length > 0;
  return (
    <fieldset className="doc-check">
      <legend>{l.title}</legend>
      {documents.length === 0 ? <p className="notice">{l.none}</p> : (
        <ul>
          {documents.map((d) => (
            <li key={d.key}>
              <span>{d.label}</span>
              <span className="upload-state done"><CheckCircle2 aria-hidden="true" />{l.uploaded}</span>
              <a className="btn btn-small" href={d.href} target="_blank" onClick={() => setSeen((x) => (x.includes(d.key) ? x : [...x, d.key]))}><Eye aria-hidden="true" /> {seen.includes(d.key) ? l.viewed : l.view}</a>
            </li>
          ))}
        </ul>
      )}
      <label className="check-line"><input type="checkbox" name="age_verified" value="true" defaultChecked={checked} disabled={!ready} /> {l.confirm}</label>
      {!ready && documents.length > 0 && <p className="muted">{l.openFirst}</p>}
    </fieldset>
  );
}
