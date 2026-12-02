"use client";
// Upload a document or scan it. Upload attaches the worker's copy at once; scan opens a scanner that reads the document.
// At registration the picture travels with the form; on an existing record it is stored at once.
import { ScanLine, Upload } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { submit } from "@/app/(app)/actions";
import { type Details, fileData, scannedPage, type Words } from "@/lib/scan";

export type CaptureText = {
  upload: string; scan: string; scanning: string; uploading: string; uploaded: string; remove: string; failed: string; tooLarge: string; fromScan: string; fromUpload: string;
  choose: string; scannerTitle: string; scannerHint: string; uploadedCopy: string;
  words: Words;
};
const SCAN_SECONDS = 6; // the page is read within ten seconds; storing it takes about a second

type Props = { kind: string; label: string; text: CaptureText; details: Details | (() => Details) } & (
  | { form: true; required?: boolean }
  | { form?: false; personId: string }
);

export function DocumentCapture(props: Props) {
  const { kind, label, text, details } = props;
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);
  const [phase, setPhase] = useState<"idle" | "scanning" | "uploading" | "done">("idle");
  const [progress, setProgress] = useState(0);
  const [picture, setPicture] = useState("");
  const [data, setData] = useState({ file: "", name: "", source: "" });
  const [error, setError] = useState("");
  const timer = useRef<ReturnType<typeof setInterval> | undefined>(undefined);
  useEffect(() => () => clearInterval(timer.current), []);
  const current = () => (typeof details === "function" ? details() : details);

  async function store(file: string, name: string, source: "upload" | "scan") {
    setError("");
    if (props.form) { setData({ file, name, source }); setPicture(file); setPhase("done"); return; }
    setPhase("uploading"); setPicture(file);
    const form = new FormData();
    form.set("_action", "attach_document");
    form.set("person_id", props.personId); form.set("kind", kind); form.set("data", file); form.set("file_name", name); form.set("source", source);
    try {
      const result = await submit(form);
      if (result && "ok" in result) { setData({ file, name, source }); setPhase("done"); router.refresh(); return; }
      setError(text.failed);
    } catch { setError(text.failed); }
    setPhase("idle");
  }

  /** The worker's copy goes in at once. */
  const upload = () => void store(scannedPage(kind, current(), { ...text.words, scanned: text.uploadedCopy }), `${kind}-copy.svg`, "upload");

  async function chosen(file: File | undefined) {
    if (!file) return;
    const out = await fileData(file);
    if (!out) { setError(text.tooLarge); return; }
    await store(out, file.name, "upload");
  }

  function scan() {
    setError(""); setPhase("scanning"); setProgress(0);
    const page = scannedPage(kind, current(), text.words);
    setPicture(page);
    const began = Date.now();
    timer.current = setInterval(() => {
      const share = Math.min(1, (Date.now() - began) / (SCAN_SECONDS * 1000));
      setProgress(share);
      if (share >= 1) { clearInterval(timer.current); void store(page, `${kind}-scan.svg`, "scan"); }
    }, 100);
  }

  const busy = phase === "scanning" || phase === "uploading";
  const pct = Math.round(progress * 100);
  return (
    <div className="capture">
      <div className="capture-head"><strong>{label}{props.form && props.required && <span className="req" aria-hidden="true"> *</span>}</strong></div>
      <div className="buttons">
        <button type="button" className="btn btn-small" disabled={busy} onClick={upload}><Upload aria-hidden="true" /> {text.upload}</button>
        <button type="button" className="btn btn-small" disabled={busy} onClick={scan}><ScanLine aria-hidden="true" /> {text.scan}</button>
        <button type="button" className="link-button" disabled={busy} onClick={() => input.current?.click()}>{text.choose}</button>
        <input ref={input} type="file" accept="image/*,application/pdf" hidden aria-label={`${text.choose}: ${label}`} onChange={(e) => { void chosen(e.target.files?.[0]); e.target.value = ""; }} />
      </div>

      {phase === "scanning" && (
        <div className="scan-modal" role="dialog" aria-modal="true" aria-label={`${text.scannerTitle}: ${label}`}>
          <div className="scan-box">
            <h3>{text.scannerTitle}: {label}</h3>
            <p className="muted">{text.scannerHint}</p>
            <figure className="scan-view scanning">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={picture} alt="" className="scan-ghost" />
              <img src={picture} alt={label} className="scan-lit" style={{ clipPath: `inset(0 0 ${100 - pct}% 0)` }} />
              <span className="scan-line" style={{ top: `${pct}%` }} aria-hidden="true" />
            </figure>
            <div className="scan-progress" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}><span style={{ width: `${pct}%` }} /></div>
            <p role="status">{text.scanning} {pct}%</p>
          </div>
        </div>
      )}

      {(phase === "uploading" || phase === "done") && (
        <p className={`capture-state ${phase}`} role="status">
          {phase === "uploading" ? text.uploading : <>✓ {text.uploaded} · {data.source === "scan" ? text.fromScan : text.fromUpload}</>}
          {phase === "done" && props.form && <> · <button type="button" className="link-button" onClick={() => { setPhase("idle"); setPicture(""); setData({ file: "", name: "", source: "" }); }}>{text.remove}</button></>}
        </p>
      )}
      {error && <p className="notice notice-error" role="alert">{error}</p>}
      {props.form && (
        <>
          <input type="hidden" name={`file_${kind}`} value={data.file} />
          <input type="hidden" name={`name_${kind}`} value={data.name} />
          <input type="hidden" name={`source_${kind}`} value={data.source} />
          {props.required && <input className="sr-only" tabIndex={-1} aria-hidden="true" required value={data.file} onChange={() => {}} />}
        </>
      )}
    </div>
  );
}
