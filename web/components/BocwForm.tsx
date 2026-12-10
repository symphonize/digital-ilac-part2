"use client";
// Form XXVII, as the Labour Department's portal takes it: enter, upload, preview, pay, submit to the Assistant Labour Officer.
import { Briefcase, CheckCircle2, FileUp, History, Landmark, MapPin, Plus, Tag, Trash2, Upload, User, Users } from "lucide-react";
import { useEffect, useRef, useState, useTransition } from "react";
import { checkAadhaar } from "@/app/(app)/aadhaar";
import { CHOICES, choiceText, fee, fieldText, type Member, yearsFor } from "@/lib/bocw-form";
import type { DuplicateCheck, DuplicatePages } from "@/lib/duplicate";
import { type FileKind, readyFile } from "@/lib/ready-files";
import { freshWorkers, KNOWN_WORKERS, type ReadyWorker, usedWorker } from "@/lib/ready-workers";
import { fileData } from "@/lib/scan";
import { AadhaarResult } from "./AadhaarResult";
import { Progress, Sheet, type SheetSection } from "./BocwParts";
import { useFormMessages } from "./Messages";
import { PayFlow } from "./PayFlow";
import { useBocwSubmit } from "./useBocwSubmit";

type Values = Record<string, string>;
type Props = {
  labels: Values;
  kind: "new" | "legacy";
  applicationId?: string;
  personId?: string;
  pages: DuplicatePages;
  /** Filled at the doorstep: the form and the cash receipt wait on the device and are sent when a connection returns. */
  offline?: (record: Values) => Promise<void>;
  initial: Values;
  family: Member[];
  /** Fields the Administrator added to registration. */
  extra?: { name: string; label: string; required: boolean }[];
};

const blank: Member = { name: "", relation: "spouse", dob: "", aadhaar: "", nominee: "yes", share: "100" };

/** A new application may be filled from one of the ready workers; one opened from a record or sent back keeps its own details. */
export function BocwForm(props: Props) {
  const [chosen, setChosen] = useState("");
  // The new names are made in the browser, so they are added once the page is there.
  const [workers, setWorkers] = useState<ReadyWorker[]>(KNOWN_WORKERS);
  useEffect(() => setWorkers([...KNOWN_WORKERS, ...freshWorkers()]), []);
  const { labels: l } = props;
  if (props.applicationId || props.personId) return <Application {...props} />;
  const ready = chosen === "" ? null : workers[Number(chosen)];
  return (
    <>
      <div className="panel ready">
        <label className="field" htmlFor="ready-worker"><span>{l.fillFor}</span>
          <select id="ready-worker" className="input" value={chosen} onChange={(e) => setChosen(e.target.value)}>
            <option value="">{l.fillNone}</option>
            {workers.map((w, i) => <option key={w.initial.aadhaar} value={i}>{w.initial.name} · {w.known ? l[`ready_${w.known}`] : choiceText(l, w.initial.trade)}</option>)}
          </select>
        </label>
      </div>
      <Application key={chosen} {...props} initial={ready?.initial ?? props.initial} family={ready?.family ?? props.family} />
    </>
  );
}

function Application({ labels: l, kind, applicationId, personId, pages, offline, initial, family: given, extra = [] }: Props) {
  const { fields: f, errors } = useFormMessages();
  const form = useRef<HTMLFormElement>(null);
  const [step, setStep] = useState<"edit" | "preview" | "pay">("edit");
  const [family, setFamily] = useState<Member[]>(given.length ? given : [blank]);
  const [files, setFiles] = useState<Partial<Record<FileKind, { data: string; name: string }>>>({});
  const [dob, setDob] = useState(initial.dob ?? "");
  const [years, setYears] = useState("1");
  const [payer, setPayer] = useState("");
  const [union, setUnion] = useState(initial.union_member === "yes");
  const [gramG, setGramG] = useState(initial.gramg_worker === "yes");
  const [same, setSame] = useState(initial.present_same !== "no");
  const [summary, setSummary] = useState<SheetSection[]>([]);
  const { send: deliver, pending, error, setError } = useBocwSubmit();
  const resubmit = !!applicationId;
  const payable = kind === "new" && !resubmit;
  const allowed = yearsFor(dob);
  const chosenYears = allowed.includes(Number(years)) ? years : String(allowed[0] ?? 1);
  // A new application opens only after the register has been searched. A returned one was searched when it was first made.
  const [check, setCheck] = useState<DuplicateCheck | null>(null);
  const [passed, setPassed] = useState({ ids: "", reason: "" });
  const [checking, startCheck] = useTransition();
  const [againFor, setAgainFor] = useState("");
  const [entered, setEntered] = useState({ name: "", dob: "", phone: "", village: "" });
  const common: FileKind[] = ["photo", "signature", "declaration"];
  const kinds: FileKind[] = kind === "legacy" ? [...common, "old_card"] : common;

  const member = (i: number, patch: Partial<Member>) => setFamily((list) => list.map((m, n) => (n === i ? { ...m, ...patch } : m)));
  const value = (name: string) => String(new FormData(form.current!).get(name) ?? "");

  const ids = (c: DuplicateCheck) => (c.result === "possible" ? c.found.map((m) => m.person_id).join() : "");
  const ownRecord = check?.result === "registered" && check.found.person_id === personId && !check.found.application_id;
  const open = !!offline || resubmit || (!!check && (check.result === "none" || ownRecord || (check.result === "possible" && passed.ids === ids(check))));

  async function search(): Promise<DuplicateCheck | null> {
    const now = { name: value("name"), dob: value("dob"), phone: value("phone"), village: value("village") };
    const result = await checkAadhaar({ aadhaar: value("aadhaar"), name: now.name, phone: now.phone, dob: now.dob });
    if ("error" in result) { setError(errors[result.error] ?? errors.invalid_value); return null; }
    setError(""); setEntered(now); setCheck(result.data);
    return result.data;
  }
  const runCheck = () => {
    if (!/^[0-9]{12}$/.test(value("aadhaar"))) { setError(l.aadhaarHint); return; }
    startCheck(async () => { await search(); });
  };

  const text = (name: string, props: React.InputHTMLAttributes<HTMLInputElement> = {}, optional = false) => (
    <div className="field">
      <label htmlFor={`b-${name}`}>{f[name]}{!optional && <span className="req" aria-hidden="true"> *</span>}</label>
      <input id={`b-${name}`} name={name} className="input" required={!optional} defaultValue={initial[name] ?? ""} autoComplete="off" {...props} />
    </div>
  );
  const pick = (name: string, options: readonly string[], start = "", optional = false) => (
    <div className="field">
      <label htmlFor={`b-${name}`}>{f[name]}{!optional && <span className="req" aria-hidden="true"> *</span>}</label>
      <select id={`b-${name}`} name={name} className="input" required={!optional} defaultValue={initial[name] ?? start}>
        <option value="">—</option>
        {options.map((o) => <option key={o} value={o}>{choiceText(l, o)}</option>)}
      </select>
    </div>
  );

  async function chosen(k: FileKind, file: File | undefined) {
    if (!file) return;
    setError("");
    // At the doorstep the signed declaration is photographed; at the desk it is a PDF.
    const data = k === "declaration" && !offline && file.type !== "application/pdf" ? null : await fileData(file);
    if (!data) { setError(k === "declaration" && !offline ? errors.invalid_file : errors.file_too_large); return; }
    setFiles((all) => ({ ...all, [k]: { data, name: file.name } }));
  }

  const day = (v: string) => new Intl.DateTimeFormat("en-IN", { dateStyle: "medium" }).format(new Date(v));

  const [receipt, setReceipt] = useState("");
  const [taken, setTaken] = useState(false);
  async function preview() {
    const share = family.filter((m) => m.nominee === "yes").reduce((sum, m) => sum + Number(m.share || 0), 0);
    if (share !== 100) { setError(errors.nominee_share); return; }
    if (!resubmit) {
      const missing = kinds.filter((k) => !files[k]);
      if (missing.length) { setError(`${errors.missing_fields} ${missing.map((k) => f[`file_${k}`]).join(", ")}`); return; }
      if (value("account") !== value("account_again")) { setError(errors.account_mismatch); return; }
    }
    const tail = (v: string) => (v ? `XXXX${v.slice(-4)}` : "");
    const shown = (n: string) => {
      if (n === "aadhaar" || n === "account") return tail(value(n)) || initial[n] || "—";
      const v = value(n);
      if (n === "ifsc" || n === "old_reg_id") return v.toUpperCase() || "—";
      if (n === "present_same" || n === "gramg_worker" || n === "union_member") return v === "yes" ? l.yes : l.no;
      if (v && ["dob", "old_reg_date", "old_valid_until"].includes(n)) return day(v);
      return fieldText(l, n, v);
    };
    const block = (title: string, names: string[]): SheetSection => ({ title, items: names.map((n) => [n === "present_same" ? l.presentSame : f[n], shown(n)] as [string, string]).filter(([, v]) => v !== "—") });
    const rows: SheetSection[] = [
      block(l.workerTitle, ["name", "father_name", "gender", "dob", "phone", "alternate_phone", "aadhaar", "religion", "caste", "sub_caste", "marital_status"]),
      { title: l.familyTitle, items: family.map((m, i) => [`${l.member} ${i + 1}`, <>{m.name}<small>{[choiceText(l, m.relation), m.dob && day(m.dob), tail(m.aadhaar ?? ""), m.nominee === "yes" ? `${l.nominee} ${m.share}%` : ""].filter(Boolean).join(" · ")}</small></>]) },
      block(l.bankTitle, ["ifsc", "bank_name", "branch", "account", "account_name"]),
      block(l.addressTitle, ["state", "district", "mandal", "village", "door", "ward", "landmark", "town", "pincode", "present_same", "present_address"]),
      block(l.otherTitle, ["gramg_worker", "job_card", "union_member", "union_name", "union_reg_no"]),
      block(l.workplaceTitle, ["employer", "organisation", "trade", "training", "work_district", "work_mandal", "work_village", "work_door", "work_pincode"]),
      { title: l.uploads, items: kinds.map((k) => [f[`file_${k}`], <span className="upload-state done"><CheckCircle2 aria-hidden="true" />{l.uploaded}</span>]) },
      ...(extra.length ? [{ title: l.extraTitle, items: extra.map((e) => [e.label, value(e.name) || "—"] as [string, string]) }] : []),
      ...(kind === "legacy" ? [block(l.legacyTitle, ["old_reg_id", "old_reg_date", "old_valid_until"])] : []),
    ];
    if (!resubmit && !offline) {
      // Searched again now that the name, date of birth and mobile are filled in.
      const found = await search();
      const mine = found?.result === "registered" && found.found.person_id === personId && !found.found.application_id;
      if (!found || !(found.result === "none" || mine || (found.result === "possible" && passed.ids === ids(found)))) { document.getElementById("s-check")?.scrollIntoView(); return; }
    }
    setPayer(value("name"));
    setError(""); setSummary(rows); setStep("preview");
    window.scrollTo({ top: 0 });
  }

  function send(mode?: string) {
    if (initial.aadhaar) usedWorker(initial.aadhaar);
    const data = new FormData(form.current!);
    data.set("_action", "submit_bocw");
    data.set("kind", kind);
    if (mode) { data.set("payment_mode", mode); data.set("years", chosenYears); }
    data.set("family", JSON.stringify(family.map((m) => ({ ...m, share: m.nominee === "yes" ? String(m.share ?? "") : "" }))));
    for (const k of kinds) if (files[k]) { data.set(`file_${k}`, files[k]!.data); data.set(`name_${k}`, files[k]!.name); }
    if (offline) {
      data.delete("_action");
      data.set("cash_receipt", receipt.trim()); data.set("years", chosenYears); data.set("declaration_accepted", "true"); data.set("consent_registration", "true"); data.delete("payment_mode");
      void offline(Object.fromEntries([...data].filter((e): e is [string, string] => typeof e[1] === "string"))).catch(() => setError(errors.server_error));
      return;
    }
    deliver(data);
  }

  /** One upload: Upload attaches the file at once; another file may be chosen from the computer. */
  const uploadRow = (k: FileKind) => {
    const done = !!files[k] || resubmit;
    return (
      <li key={k}>
        <span className="upload-name">{f[`file_${k}`]}{!resubmit && <span className="req" aria-hidden="true"> *</span>}</span>
        <span className={done ? "upload-state done" : "upload-state"} role="status">{done && <CheckCircle2 aria-hidden="true" />}{done ? l.uploaded : l.notUploaded}</span>
        <button type="button" className="btn btn-small" onClick={() => { setError(""); const file = readyFile(k, value("name"), kind === "legacy" ? value("old_reg_id") : ""); setFiles((all) => ({ ...all, [k]: file })); }}>
          <Upload aria-hidden="true" /> {l.upload}
        </button>
        <label className="link-button upload-pick">
          {l.chooseFile}
          <input type="file" className="sr-only" aria-label={f[`file_${k}`]} accept={k === "old_card" || (k === "declaration" && offline) ? "image/jpeg,image/png,application/pdf" : k === "declaration" ? "application/pdf" : "image/jpeg,image/png"}
            onChange={(e) => { void chosen(k, e.target.files?.[0]); e.target.value = ""; }} />
        </label>
      </li>
    );
  };

  const today = new Date().toISOString().slice(0, 10);
  return (
    <form ref={form} className="bocw-form" aria-busy={pending} onSubmit={(e) => { e.preventDefault(); if (pending || step === "pay") return; if (step === "edit") { if (open) void preview(); } else if (payable) { setStep("pay"); window.scrollTo({ top: 0 }); } else send(); }}>
      {applicationId && <input type="hidden" name="id" value={applicationId} />}
      {personId && <input type="hidden" name="person_id" value={personId} />}
      <Progress label={l.stepsTitle} steps={[l.stepEnter, l.stepReview, ...(payable ? [l.stepPayment] : []), l.stepOfficer].map((label, i) => {
        const at = step === "edit" ? 0 : step === "preview" ? 1 : 2;
        return { label, state: i < at ? "done" as const : i === at ? "now" as const : "next" as const };
      })} />

      {!resubmit && !offline && (
        <section className="panel aadhaar-check" id="s-check" hidden={step !== "edit"}>
          <h2>{l.dupTitle}</h2>
          <div className="aadhaar-row">
            <div className="field">
              <label htmlFor="b-aadhaar">{f.aadhaar}<span className="req" aria-hidden="true"> *</span></label>
              <input id="b-aadhaar" name="aadhaar" className="input" required inputMode="numeric" pattern="[0-9]{12}" maxLength={12} autoComplete="off" title={l.aadhaarHint} placeholder={l.aadhaarHint} defaultValue={initial.aadhaar ?? ""}
                onChange={() => { setCheck(null); setPassed({ ids: "", reason: "" }); setAgainFor(""); }} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); runCheck(); } }} />
            </div>
            <button type="button" className="btn btn-main" disabled={checking} onClick={runCheck}>{checking ? l.dupChecking : l.dupCheck}</button>
          </div>
          {check && <AadhaarResult check={check} labels={l} pages={pages} entered={entered} reason={check.result === "possible" && passed.ids === ids(check) ? passed.reason : ""} again={!!againFor}
            onDifferent={(reason) => setPassed({ ids: ids(check), reason })} onAgain={(person) => { setAgainFor(person); setPassed({ ids: ids(check), reason: "" }); }} />}
          {againFor && !personId && <input type="hidden" name="person_id" value={againFor} />}
          {!check && <p className="muted">{l.dupFirst}</p>}
          <input type="hidden" name="duplicate_reason" value={passed.reason} />
        </section>
      )}

      <div hidden={step !== "edit" || !open} className="form-layout">
        <nav className="form-index" aria-label={l.sectionsNav}>
          <ul>
            {([["s-worker", l.workerTitle, User], ["s-family", l.familyTitle, Users], ["s-bank", l.bankTitle, Landmark], ["s-address", l.addressTitle, MapPin], ["s-other", l.otherTitle, Tag], ["s-work", l.workplaceTitle, Briefcase], ["s-uploads", l.uploads, FileUp], ...(kind === "legacy" ? [["s-legacy", l.legacyTitle, History] as const] : [])] as const).map(([id, title, Icon]) => <li key={id}><a href={`#${id}`}><Icon aria-hidden="true" />{title}</a></li>)}
          </ul>
        </nav>
        <div className="form-body">
        <section className="panel" id="s-worker">
          <h2>{l.workerTitle}</h2>
          <div className="form-grid">
            {offline && text("aadhaar", { inputMode: "numeric", pattern: "[0-9]{12}", maxLength: 12, title: l.aadhaarHint, placeholder: l.aadhaarHint })}
            {resubmit && text("aadhaar", { inputMode: "numeric", pattern: "[0-9]{12}", maxLength: 12, title: l.aadhaarHint, placeholder: initial.aadhaar || l.aadhaarHint, defaultValue: "" }, true)}
            {text("name", { maxLength: 120, minLength: 2 })}
            {text("father_name", { maxLength: 120 })}
            {pick("gender", CHOICES.gender)}
            {text("dob", { type: "date", max: today, onChange: (e) => setDob(e.target.value) })}
            {text("phone", { inputMode: "numeric", pattern: "[6-9][0-9]{9}", maxLength: 10 })}
            {text("alternate_phone", { inputMode: "numeric", pattern: "[6-9][0-9]{9}", maxLength: 10 }, true)}
            {pick("religion", CHOICES.religion)}
            {pick("caste", CHOICES.caste)}
            {text("sub_caste", { maxLength: 60 })}
            {pick("marital_status", CHOICES.marital_status)}
          </div>
          <p className="muted">{l.ageRule}</p>
        </section>

        <section className="panel" id="s-family">
          <h2>{l.familyTitle}</h2>
          <p className="muted">{l.familyHint}</p>
          {family.map((m, i) => (
            <fieldset key={i} className="member">
              <legend>{l.member} {i + 1}</legend>
              <div className="form-grid">
                <label className="field"><span>{f.member_name} *</span><input className="input" required value={m.name} maxLength={120} onChange={(e) => member(i, { name: e.target.value })} /></label>
                <label className="field"><span>{f.relation} *</span><select className="input" value={m.relation} onChange={(e) => member(i, { relation: e.target.value })}>{CHOICES.relation.map((o) => <option key={o} value={o}>{choiceText(l, o)}</option>)}</select></label>
                <label className="field"><span>{f.dob} *</span><input type="date" className="input" required max={today} value={m.dob} onChange={(e) => member(i, { dob: e.target.value })} /></label>
                <label className="field"><span>{f.aadhaar}{!resubmit && " *"}</span><input className="input" required={!resubmit} pattern="[0-9]{12}|X{8}[0-9]{4}" maxLength={12} inputMode="numeric" value={m.aadhaar ?? ""} onChange={(e) => member(i, { aadhaar: e.target.value })} /></label>
                <label className="field"><span>{l.nominee} *</span><select className="input" value={m.nominee} onChange={(e) => member(i, { nominee: e.target.value as Member["nominee"] })}><option value="yes">{l.yes}</option><option value="no">{l.no}</option></select></label>
                {m.nominee === "yes" && <label className="field"><span>{l.share} *</span><input type="number" className="input" required min={1} max={100} value={m.share ?? ""} onChange={(e) => member(i, { share: e.target.value })} /></label>}
              </div>
              {family.length > 1 && <button type="button" className="btn btn-small" onClick={() => setFamily((list) => list.filter((_, n) => n !== i))}><Trash2 aria-hidden="true" /> {l.removeMember}</button>}
            </fieldset>
          ))}
          {family.length < 12 && <button type="button" className="btn" onClick={() => setFamily((list) => [...list, { ...blank, nominee: "no", share: "", relation: "son" }])}><Plus aria-hidden="true" /> {l.addMember}</button>}
        </section>

        <section className="panel" id="s-bank">
          <h2>{l.bankTitle}</h2>
          <div className="form-grid">
            {text("ifsc", { maxLength: 11, pattern: "[A-Za-z]{4}0[A-Za-z0-9]{6}", title: l.ifscHint, placeholder: l.ifscHint })}
            {text("bank_name", { maxLength: 80 }, true)}
            {text("branch", { maxLength: 80 }, true)}
            {text("account", { inputMode: "numeric", pattern: "[0-9]{6,18}", maxLength: 18, type: "password", placeholder: initial.account ?? "", defaultValue: resubmit ? "" : initial.account ?? "" }, resubmit)}
            {text("account_again", { inputMode: "numeric", pattern: "[0-9]{6,18}", maxLength: 18, defaultValue: resubmit ? "" : initial.account_again ?? "" }, resubmit)}
            {text("account_name", { maxLength: 120 })}
          </div>
        </section>

        <section className="panel" id="s-address">
          <h2>{l.addressTitle}</h2>
          <div className="form-grid">
            {pick("state", CHOICES.state, "Andhra Pradesh")}
            {pick("district", CHOICES.district, "Guntur")}
            {text("mandal", { maxLength: 80 })}
            {text("village", { maxLength: 80 })}
            {text("door", { maxLength: 60 }, true)}
            {text("ward", { maxLength: 60 }, true)}
            {text("landmark", { maxLength: 80 }, true)}
            {text("town", { maxLength: 80 }, true)}
            {text("pincode", { inputMode: "numeric", pattern: "[0-9]{6}", maxLength: 6 })}
          </div>
          <input type="hidden" name="present_same" value={same ? "yes" : "no"} />
          <label className="check-line"><input type="checkbox" checked={same} onChange={(e) => setSame(e.target.checked)} /> {l.presentSame}</label>
          {!same && <div className="form-grid">{text("present_address", { maxLength: 300 })}</div>}
        </section>

        <section className="panel" id="s-other">
          <h2>{l.otherTitle}</h2>
          <input type="hidden" name="gramg_worker" value={gramG ? "yes" : "no"} />
          <input type="hidden" name="union_member" value={union ? "yes" : "no"} />
          <label className="check-line"><input type="checkbox" checked={gramG} onChange={(e) => setGramG(e.target.checked)} /> {l.gramg}</label>
          {gramG && <div className="form-grid">{text("job_card", { maxLength: 40 })}</div>}
          <label className="check-line"><input type="checkbox" checked={union} onChange={(e) => setUnion(e.target.checked)} /> {l.union}</label>
          {union && <div className="form-grid">{text("union_name", { maxLength: 120 })}{text("union_reg_no", { maxLength: 40 })}</div>}
        </section>

        <section className="panel" id="s-work">
          <h2>{l.workplaceTitle}</h2>
          <div className="form-grid">
            {pick("trade", CHOICES.trade)}
            <div className="field">
              <label htmlFor="b-training">{f.training} *</label>
              <select id="b-training" name="training" className="input" required defaultValue={initial.training ?? "no"}><option value="yes">{l.yes}</option><option value="no">{l.no}</option></select>
            </div>
            {text("employer", { maxLength: 120 }, true)}
            {text("organisation", { maxLength: 160 }, true)}
            {pick("work_district", CHOICES.district, "", true)}
            {text("work_mandal", { maxLength: 80 }, true)}
            {text("work_village", { maxLength: 80 }, true)}
            {text("work_door", { maxLength: 60 }, true)}
            {text("work_pincode", { inputMode: "numeric", pattern: "[0-9]{6}", maxLength: 6 })}
          </div>
        </section>

        {extra.length > 0 && (
          <section className="panel" id="s-extra">
            <h2>{l.extraTitle}</h2>
            <div className="form-grid">
              {extra.map((e) => <label key={e.name} className="field"><span>{e.label}{e.required && " *"}</span><input name={e.name} className="input" required={e.required} maxLength={200} /></label>)}
            </div>
          </section>
        )}

        <section className="panel" id="s-uploads">
          <h2>{l.uploads}</h2>
          <p className="muted">{l.uploadsHint}</p>
          <ul className="upload-list">{common.map(uploadRow)}</ul>
        </section>

        {kind === "legacy" && (
          <section className="panel" id="s-legacy">
            <h2>{l.legacyTitle}</h2>
            <p className="muted">{l.legacyHint}</p>
            <div className="form-grid">
              {text("old_reg_id", { maxLength: 40, minLength: 3 })}
              {text("old_reg_date", { type: "date", max: today })}
              {text("old_valid_until", { type: "date" })}
            </div>
            <ul className="upload-list">{uploadRow("old_card")}</ul>
          </section>
        )}
        <div className="form-actions"><button className="btn btn-main">{l.preview}</button></div>
        </div>
      </div>

      {step !== "edit" && (
        <div hidden={step !== "preview"} className="review">
          <Sheet sections={summary.map((s, i) => (i === 0 ? { ...s, action: <button type="button" className="link-button" onClick={() => setStep("edit")}>{l.back}</button> } : s))} />
          <section className="panel declaration">
            <h2>{l.declarationTitle}</h2>
            <p lang="en">{l.declarationEn}</p>
            <p lang="te">{l.declarationTe}</p>
            <label className="check-line"><input type="checkbox" name="declaration_accepted" value="true" required /> {l.declarationAccept} *</label>
          </section>
          <section className="panel declaration">
            <h2>{l.dpdpTitle}</h2>
            <p lang="en">{l.dpdpConsentEn}</p>
            <p lang="te">{l.dpdpConsentTe}</p>
            <label className="check-line"><input type="checkbox" name="consent_registration" value="true" required /> {l.dpdpConsentAccept} *</label>
            <label className="check-line"><input type="checkbox" name="consent_notices" value="true" /> {l.dpdpNoticesAccept}</label>
          </section>
          <div className="form-actions">
            {payable && <label className="field years"><span>{f.years}</span><select name="years" className="input" value={chosenYears} onChange={(e) => setYears(e.target.value)}>{allowed.map((n) => <option key={n} value={n}>{n} — ₹{fee(n)}</option>)}</select></label>}
            <button type="button" className="btn" disabled={pending} onClick={() => setStep("edit")}>{l.back}</button>
            <button className="btn btn-main" disabled={pending}>{pending ? l.sending : payable ? l.proceedPay.replace("{amount}", `₹${fee(Number(chosenYears))}`) : l.submit}</button>
          </div>
        </div>
      )}

      {step === "pay" && offline && (
        <section className="panel cash">
          <h2>{l.cashTitle}</h2>
          <p className="cash-amount">₹{fee(Number(chosenYears))}</p>
          <ul className="rows"><li><span>{l.lineOnce}</span><span>₹50</span></li><li><span>{l.lineYears} × {chosenYears}</span><span>₹{12 * Number(chosenYears)}</span></li></ul>
          <label className="field"><span>{l.cashReceipt} *</span><input className="input" value={receipt} maxLength={40} onChange={(e) => setReceipt(e.target.value)} /></label>
          <label className="check-line"><input type="checkbox" checked={taken} onChange={(e) => setTaken(e.target.checked)} /> {l.cashTaken.replace("{amount}", `₹${fee(Number(chosenYears))}`)}</label>
          <div className="form-actions"><button type="button" className="btn" onClick={() => setStep("preview")}>{l.back}</button><button type="button" className="btn btn-main" disabled={!taken || receipt.trim().length < 3} onClick={() => send()}>{l.cashSave}</button></div>
        </section>
      )}
      {step === "pay" && !offline && (
        <PayFlow labels={l} amount={fee(Number(chosenYears))} payer={payer} lines={[[l.lineOnce, 50], [`${l.lineYears} × ${chosenYears}`, 12 * Number(chosenYears)]]}
          sending={pending} failed={!!error} onBack={() => setStep("preview")} onPaid={(mode) => send(mode)} />
      )}
      {error && <p className="notice notice-error" role="alert">{error}</p>}
    </form>
  );
}
