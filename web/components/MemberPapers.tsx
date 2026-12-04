"use client";
// A family member's documents: Upload attaches a file at once, or one is chosen from the device. Only "uploaded" shows.
import { CheckCircle2, Upload } from "lucide-react";
import { useState } from "react";
import { readyPaper } from "@/lib/ready-files";
import { fileData } from "@/lib/scan";

export type Paper = { kind: string; label: string; title: string; filed: boolean };

export function MemberPapers({ papers, member, labels: l }: { papers: Paper[]; member?: string; labels: Record<string, string> }) {
  const [files, setFiles] = useState<Record<string, { data: string; name: string }>>({});
  const [problem, setProblem] = useState(false);
  const put = (kind: string, file: { data: string; name: string }) => { setProblem(false); setFiles((all) => ({ ...all, [kind]: file })); };
  return (
    <fieldset className="study">
      <legend>{l.title}</legend>
      <ul className="upload-list">
        {papers.map((p) => {
          const done = p.filed || !!files[p.kind];
          return (
            <li key={p.kind}>
              <span className="upload-name">{p.label}</span>
              <span className={done ? "upload-state done" : "upload-state"} role="status">{done && <CheckCircle2 aria-hidden="true" />}{done ? l.uploaded : l.notUploaded}</span>
              <button type="button" className="btn btn-small" onClick={(e) => put(p.kind, readyPaper(p.title, member ?? e.currentTarget.form?.querySelector<HTMLInputElement>("[name=name]")?.value ?? ""))}><Upload aria-hidden="true" /> {l.upload}</button>
              <label className="link-button upload-pick">{l.choose}
                <input type="file" className="sr-only" aria-label={p.label} accept="image/jpeg,image/png,image/webp,application/pdf" onChange={async (e) => {
                  const chosen = e.target.files?.[0];
                  e.target.value = "";
                  if (!chosen) return;
                  const data = await fileData(chosen);
                  if (data) put(p.kind, { data, name: chosen.name }); else setProblem(true);
                }} />
              </label>
              {files[p.kind] && <><input type="hidden" name={`file_${p.kind}`} value={files[p.kind].data} /><input type="hidden" name={`file_${p.kind}_name`} value={files[p.kind].name} /></>}
            </li>
          );
        })}
      </ul>
      {problem && <p className="notice notice-error" role="alert">{l.failed}</p>}
    </fieldset>
  );
}
