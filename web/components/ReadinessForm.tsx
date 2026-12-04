"use client";
// LA-06 Worksite Permission and Readiness Checklist, recorded at the site with or without a connection.
import { useState } from "react";
import { type Capture, enqueue, isOnline, sync } from "@/lib/offline";
import { fileData } from "@/lib/scan";
import { buildingFor, drawLocation } from "@/lib/site-picture";

export type ReadinessSite = { id: string; name: string; employer: string; address: string };
const ITEMS = [1, 2, 3, 4, 5, 6];

export function ReadinessForm({ owner, sites, t, saved }: { owner: string; sites: ReadinessSite[]; t: Record<string, string>; saved: () => Promise<void> }) {
  const [site, setSite] = useState("");
  const [status, setStatus] = useState<Record<number, string>>({});
  const [decision, setDecision] = useState("");
  const [evidence, setEvidence] = useState("");
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const chosen = sites.find((s) => s.id === site);
  const today = new Date().toISOString().slice(0, 10);

  const stored = chosen ? buildingFor(chosen.id) : null;
  /** The site picture stamped with the worksite, time and coordinates, or the photograph taken there. */
  async function takeImage(photo?: File) {
    if (!chosen || !stored) return setMessage({ ok: false, text: t.chooseSite });
    const source = photo ? URL.createObjectURL(photo) : stored.src;
    const finish = async (lat: string, lng: string) => {
      try {
        setEvidence(await drawLocation(chosen, source, photo ? t.photoAtSite : `${t.pictureOnFile} · ${stored.credit}`, lat, lng, new Date()));
        setMessage(null);
      } catch {
        const data = photo ? await fileData(photo) : null;
        if (data) setEvidence(data); else setMessage({ ok: false, text: t.pictureFailed });
      } finally {
        if (photo) URL.revokeObjectURL(source);
      }
    };
    if (!navigator.geolocation) return finish("", "");
    navigator.geolocation.getCurrentPosition((pos) => void finish(pos.coords.latitude.toFixed(6), pos.coords.longitude.toFixed(6)), () => void finish("", ""), { enableHighAccuracy: true, timeout: 8000, maximumAge: 60_000 });
  }

  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const typed = Object.fromEntries([...new FormData(form)].filter(([k, x]) => typeof x === "string" && !/^(item|file)/.test(k)).map(([k, x]) => [k, String(x).trim()]));
    const value = (name: string) => String(new FormData(form).get(name) ?? "").trim();
    if (ITEMS.some((n) => status[n] === "not_met") && decision === "ready") return setMessage({ ok: false, text: t.notReadyRule });
    const capture = {
      ...typed, id: crypto.randomUUID(), type: "readiness", kind: "readiness", entry_mode: "device", worksite: chosen!.name, activity: "", worker_ref: "", workers_present: "", notes: "",
      captured_at: new Date().toISOString(), evidence, items: JSON.stringify(ITEMS.map((n) => ({ status: value(`item_status_${n}`), observation: value(`item_observation_${n}`), action: value(`item_action_${n}`), person: value(`item_person_${n}`) }))),
    } as unknown as Capture;
    try {
      await enqueue(owner, capture);
    } catch {
      return setMessage({ ok: false, text: t.deviceFailed });
    }
    form.reset(); setSite(""); setStatus({}); setDecision(""); setEvidence("");
    await saved();
    setMessage({ ok: true, text: isOnline() ? t.sending : t.savedOffline });
    void sync(owner);
  }

  const input = (name: string, props: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <label className="field"><span>{t[name]}{props.required && " *"}</span><input name={name} className="input" autoComplete="off" maxLength={120} {...props} /></label>
  );
  return (
    <form onSubmit={save} className="panel readiness">
      <h2>{t.title}</h2>
      <p className="muted">{t.help}</p>
      <div className="form-grid">
        <label className="field"><span>{t.worksite} *</span><select name="worksite_id" className="input" required value={site} onChange={(e) => setSite(e.target.value)}><option value="">—</option>{sites.map((s) => <option key={s.id} value={s.id}>{s.name} · {s.employer}</option>)}</select></label>
        <label className="field"><span>{t.location} *</span><input name="location" key={site} className="input" required maxLength={300} defaultValue={chosen?.address ?? ""} /></label>
        {input("permission_ref", { required: true, minLength: 2, maxLength: 80 })}
        {input("valid_until", { type: "date" })}
        {input("visit_date", { type: "date", required: true, max: today, defaultValue: today })}
        {input("trip_ref", { placeholder: "TRIP-0001", maxLength: 40 })}
        {input("batch_ref", { placeholder: "BAT-0001", maxLength: 40 })}
        {input("activity_category", { required: true, list: "categories" })}
        {input("site_host", { required: true, minLength: 2 })}
        {input("trainer", { required: true, minLength: 2 })}
        {input("permitted_activity", { required: true, maxLength: 300 })}
        {input("participant_category", { required: true, list: "participants", maxLength: 80 })}
        {input("capacity", { type: "number", required: true, min: 0, max: 5000 })}
      </div>
      {chosen && stored && !evidence && (
        <figure className="site-picture">
          {/* eslint-disable-next-line @next/next/no-img-element -- held with the application so it shows offline */}
          <img src={stored.src} alt={chosen.name} />
          <figcaption className="muted">{chosen.name} · {chosen.employer}<br />{stored.credit}</figcaption>
        </figure>
      )}
      <datalist id="categories">{[t.category1, t.category2, t.category3].map((x) => <option key={x} value={x} />)}</datalist>
      <datalist id="participants">{[t.participant1, t.participant2, t.participant3].map((x) => <option key={x} value={x} />)}</datalist>
      <h3>{t.checks}</h3>
      {ITEMS.map((n) => (
        <fieldset key={n} className="member">
          <legend>{n}. {t[`item${n}`]}</legend>
          <div className="form-grid">
            <label className="field"><span>{t.status} *</span><select name={`item_status_${n}`} className="input" required value={status[n] ?? ""} onChange={(e) => setStatus((all) => ({ ...all, [n]: e.target.value }))}><option value="">—</option>{["met", "not_met", "not_applicable"].map((k) => <option key={k} value={k}>{t[k]}</option>)}</select></label>
            <label className="field"><span>{status[n] === "not_applicable" ? `${t.reason} *` : t.observation}</span><input name={`item_observation_${n}`} className="input" maxLength={300} required={status[n] === "not_applicable"} minLength={status[n] === "not_applicable" ? 5 : undefined} /></label>
            {status[n] === "not_met" && <><label className="field"><span>{t.action} *</span><input name={`item_action_${n}`} className="input" required minLength={3} maxLength={300} /></label><label className="field"><span>{t.person} *</span><input name={`item_person_${n}`} className="input" required minLength={2} maxLength={120} /></label></>}
          </div>
        </fieldset>
      ))}
      <div className="form-grid">
        {input("deficiencies", { maxLength: 500 })}
        {input("corrective_action", { maxLength: 300 })}
        {input("action_person", {})}
        <label className="field"><span>{t.decision} *</span><select name="decision" className="input" required value={decision} onChange={(e) => setDecision(e.target.value)}><option value="">—</option>{["ready", "ready_with_restriction", "not_ready"].map((k) => <option key={k} value={k}>{t[k]}</option>)}</select></label>
        {decision === "ready_with_restriction" && input("restriction", { required: true, minLength: 3, maxLength: 300 })}
        {input("recheck_date", { type: "date" })}
      </div>
      <div className="geo">
        <button type="button" className="btn" disabled={!chosen} onClick={() => void takeImage()}>{t.captureImage}</button>
        <label className="link-button upload-pick">{t.takePhoto}<input type="file" name="file" className="sr-only" accept="image/*" capture="environment" onChange={(e) => { const file = e.target.files?.[0]; if (file) void takeImage(file); e.target.value = ""; }} /></label>
        {evidence && (
          <figure>
            {/* eslint-disable-next-line @next/next/no-img-element -- a picture made on this device */}
            <img src={evidence} alt={t.evidenceAdded} width={320} height={200} />
            <figcaption className="upload-state done" role="status">{t.evidenceAdded}</figcaption>
          </figure>
        )}
      </div>
      <label className="check-line"><input type="checkbox" name="host_confirmed" value="true" required /> {t.hostConfirms}</label>
      <label className="check-line"><input type="checkbox" name="trainer_confirmed" value="true" required /> {t.trainerConfirms}</label>
      <p className="muted">{t.note}</p>
      <button className="btn btn-main">{t.save}</button>
      {message && <p className={message.ok ? "notice notice-ok" : "notice notice-error"} role="status">{message.text}</p>}
    </form>
  );
}
