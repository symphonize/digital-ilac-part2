"use client";
// Proof of an outcome: a picture or a PDF, sent with the form. Only "uploaded" is shown here.
import { CheckCircle2, Upload } from "lucide-react";
import { useState } from "react";
import { fileData } from "@/lib/scan";

export function ProofFile({ label, done, failed, name = "evidence_file" }: { label: string; done: string; failed: string; name?: string }) {
  const [file, setFile] = useState<{ data: string; name: string } | null>(null);
  const [problem, setProblem] = useState(false);
  return (
    <div className="proof">
      <label className="btn btn-small upload-pick"><Upload aria-hidden="true" /> {label}
        <input type="file" className="sr-only" accept="image/jpeg,image/png,image/webp,application/pdf" onChange={async (e) => {
          const chosen = e.target.files?.[0];
          if (!chosen) return;
          const data = await fileData(chosen);
          setProblem(!data);
          setFile(data ? { data, name: chosen.name } : null);
        }} />
      </label>
      {file && <><span className="upload-state done"><CheckCircle2 aria-hidden="true" />{done}</span><input type="hidden" name={name} value={file.data} /><input type="hidden" name={name === "evidence_file" ? "evidence_name" : `${name}_name`} value={file.name} /></>}
      {problem && <span className="notice notice-error" role="alert">{failed}</span>}
    </div>
  );
}
