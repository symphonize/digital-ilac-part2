"use client";
// Offline capture (S17) and the device queue with reconciliation (S18).
import { Wifi, WifiOff } from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { submit } from "@/app/(app)/actions";
import { Combo } from "./Combo";
import { BocwForm } from "./BocwForm";
import { type ReadinessSite, ReadinessForm } from "./ReadinessForm";
import { BUILDINGS, buildingFor, drawLocation } from "@/lib/site-picture";
import type { DuplicatePages } from "@/lib/duplicate";
import { type Capture, enqueue, isForcedOffline, isOnline, open, queue, type Queued, remove, retry, setForcedOffline, sync } from "@/lib/offline";

export type FieldText = Record<string, string>;
export type ServerRecord = { id: string; ref: string; activity: string | null; worker_ref: string | null; lat?: string | null; lng?: string | null; workers_present: number | null; notes: string | null; captured_at: string; received_at: string; status: string };

const PAGES = ["/field-capture", "/sync-and-reconciliation"];

/** Registers the offline worker, saves this page and its files, and sends the queue whenever a connection returns. */
function useOffline(owner: string) {
  const [online, setOnline] = useState(true);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const update = () => { setOnline(isOnline()); if (isOnline()) void sync(owner); };
    update();
    window.addEventListener("online", update);
    window.addEventListener("offline", update);
    window.addEventListener("ilac-connection", update);
    const timer = setInterval(() => void sync(owner), 60_000);
    void (async () => {
      if (!("serviceWorker" in navigator)) return;
      await navigator.serviceWorker.register("/sw.js");
      await navigator.serviceWorker.ready;
      if (!navigator.onLine) return setReady(true);
      // Application files and the Board's images (served directly from /brand).
      const files = performance.getEntriesByType("resource").map((e) => e.name)
        .filter((n) => n.startsWith(`${location.origin}/_next/static/`) || n.startsWith(`${location.origin}/brand/`));
      const pages = await caches.open("ilac-pages");
      await (await caches.open("ilac-files")).addAll([...new Set(files), ...BUILDINGS.map((b) => b.src)]);
      for (const path of PAGES) {
        const response = await fetch(path, { headers: { accept: "text/html" } });
        if (!response.ok || response.redirected) continue;
        const html = await response.clone().text();
        const assets = [...html.matchAll(/(?:src|href)="(\/(?:_next\/static|brand)\/[^"]+)"/g)].map((m) => m[1]);
        await (await caches.open("ilac-files")).addAll([...new Set(assets)]);
        await pages.put(path, response);
      }
      setReady(true);
    })().catch(() => setReady(false));
    return () => { window.removeEventListener("online", update); window.removeEventListener("offline", update); window.removeEventListener("ilac-connection", update); clearInterval(timer); };
  }, [owner]);
  return { online, ready };
}

function useQueue(owner: string) {
  const [items, setItems] = useState<(Queued & { capture: Capture })[]>([]);
  const refresh = useCallback(async () => {
    setItems(await Promise.all((await queue(owner)).map(async (q) => ({ ...q, capture: await open(q) }))));
  }, [owner]);
  useEffect(() => {
    void refresh();
    const changed = () => void refresh();
    window.addEventListener("ilac-queue", changed);
    return () => window.removeEventListener("ilac-queue", changed);
  }, [refresh]);
  return { items, refresh };
}

function Connection({ online, ready, t }: { online: boolean; ready: boolean; t: FieldText }) {
  return (
    <p className={online ? "notice notice-ok connection" : "notice connection"} role="status">
      {online ? <Wifi aria-hidden="true" /> : <WifiOff aria-hidden="true" />}
      <strong>{online ? t.online : t.offline}</strong>
      <span>{isForcedOffline() ? t.offlineForced : ready ? t.offlineReady : t.offlinePreparing}</span>
      <button type="button" className="btn btn-small" onClick={() => setForcedOffline(online)}>{online ? t.goOffline : t.goOnline}</button>
    </p>
  );
}

export type Outreach = { labels: Record<string, string>; pages: DuplicatePages; extra: { name: string; label: string; required: boolean }[] };

export function FieldCapture({ owner, sites, required, version, t, link, registration, readiness }: {
  owner: string; sites: { id: string; text: string; name: string; employer: string; address: string }[]; required: string[]; version: number;
  t: FieldText; link: string; registration: Outreach; readiness: { labels: Record<string, string>; enabled: boolean };
}) {
  const { online, ready } = useOffline(owner);
  const { items, refresh } = useQueue(owner);
  const [saved, setSaved] = useState("");
  const [purpose, setPurpose] = useState<"capture" | "outreach" | "readiness">("capture");
  const [round, setRound] = useState(0); // a saved registration starts a clean form
  const [kept, setKept] = useState("");
  const only = sites.length === 1 ? sites[0] : null;
  const [builder, setBuilder] = useState(only?.employer ?? "");
  const [worksite, setWorksite] = useState(only?.name ?? "");
  const [address, setAddress] = useState("");
  const [adding, setAdding] = useState("");
  const same = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();
  // The record's worksite is the one both boxes name.
  const matched = sites.find((s) => same(s.name, worksite) && same(s.employer, builder));
  const site = matched?.id ?? "";
  const employers = [...new Set(sites.map((s) => s.employer))];
  const builderKnown = employers.some((e) => same(e, builder));
  const sitesOf = (employer: string) => sites.filter((s) => same(s.employer, employer));
  const [image, setImage] = useState<{ data: string; lat: string; lng: string } | null>(null);
  const [locating, setLocating] = useState("");
  const need = (name: string) => required.includes(name);
  const star = (name: string) => need(name) && <span className="req" aria-hidden="true"> *</span>;
  const waiting = items.filter((i) => i.state === "pending").length;

  async function takeImage(photo?: File) {
    if (!matched) return setLocating(t.chooseSiteFirst);
    setLocating(t.locating);
    const stored = buildingFor(matched.id);
    const source = photo ? URL.createObjectURL(photo) : stored.src;
    const finish = async (lat: string, lng: string, note: string) => {
      try {
        setImage({ data: await drawLocation(matched, source, photo ? t.photoAtSite : `${t.pictureOnFile} · ${stored.credit}`, lat, lng, new Date()), lat, lng });
        setLocating(note);
      } catch {
        setLocating(t.pictureFailed);
      } finally {
        if (photo) URL.revokeObjectURL(source);
      }
    };
    if (!navigator.geolocation) return finish("", "", t.locationUnavailable);
    navigator.geolocation.getCurrentPosition(
      (pos) => void finish(pos.coords.latitude.toFixed(6), pos.coords.longitude.toFixed(6), ""),
      () => void finish("", "", t.locationUnavailable),
      { enableHighAccuracy: true, timeout: 8000, maximumAge: 60_000 },
    );
  }

  /** A worksite not yet in the registry can be added from here while connected. */
  async function addSite() {
    const data = new FormData();
    data.set("_action", "add_worksite"); data.set("name", worksite.trim()); data.set("employer", builder.trim()); data.set("address", address.trim());
    setAdding(t.addingSite);
    try {
      const result = await submit(data);
      setAdding(result && "error" in result ? t.addSiteFailed : t.siteAdded);
    } catch {
      setAdding(t.addSiteFailed);
    }
  }

  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const value = (name: string) => String(new FormData(form).get(name) ?? "").trim();
    if (!matched) return setSaved(t.chooseSiteFirst);
    const chosen = matched;
    const capture: Capture = {
      id: crypto.randomUUID(), worksite_id: chosen.id, worksite: chosen.name, kind: value("kind"), entry_mode: "device",
      activity: value("activity"), worker_ref: "", workers_present: value("workers_present"), notes: value("notes"),
      captured_at: new Date().toISOString(), lat: image?.lat, lng: image?.lng, geo_image: image?.data,
    };
    try {
      await enqueue(owner, capture);
    } catch {
      return setSaved(t.deviceFailed); // the form keeps what was typed
    }
    form.reset();
    setImage(null); setLocating(""); setAdding(""); setAddress(""); setBuilder(only?.employer ?? ""); setWorksite(only?.name ?? "");
    await refresh();
    setSaved(isOnline() ? t.savedSending : t.savedOffline);
    void sync(owner);
  }

  return (
    <>
      <Connection online={online} ready={ready} t={t} />
      <fieldset className="panel checks purpose">
        <legend>{t.purpose}</legend>
        <label><input type="radio" name="purpose" checked={purpose === "capture"} onChange={() => setPurpose("capture")} /> {t.purposeCapture}</label>
        <label><input type="radio" name="purpose" checked={purpose === "outreach"} onChange={() => setPurpose("outreach")} /> {t.purposeOutreach}</label>
        {readiness.enabled && <label><input type="radio" name="purpose" checked={purpose === "readiness"} onChange={() => setPurpose("readiness")} /> {readiness.labels.title}</label>}
      </fieldset>
      {purpose === "outreach" ? (
        <>
          <p className="muted">{t.outreachHelp}</p>
          {kept && <p className="notice notice-ok" role="status">{kept}</p>}
          <BocwForm key={round} labels={registration.labels} pages={registration.pages} extra={registration.extra} kind="new" initial={{}} family={[]} offline={async (record) => {
            const capture = { ...record, id: crypto.randomUUID(), type: "outreach", kind: "outreach", entry_mode: "device", worksite: record.name, worksite_id: "", activity: "", worker_ref: "", workers_present: "", notes: "",
              captured_at: new Date().toISOString(), amount: String(50 + 12 * Number(record.years)) } as unknown as Capture;
            await enqueue(owner, capture);
            await refresh();
            setKept(isOnline() ? t.outreachSending : t.outreachSaved); setRound((n) => n + 1); window.scrollTo({ top: 0 });
            void sync(owner);
          }} />
        </>
      ) : purpose === "readiness" ? (
        <ReadinessForm owner={owner} sites={sites as ReadinessSite[]} t={readiness.labels} saved={refresh} />
      ) : (
      <form onSubmit={save} className="panel">
        <p className="muted">{t.rule.replace("{version}", String(version))}</p>
        <div className="form-grid">
          <Combo name="constructor_name" label={t.builder} value={builder} placeholder={t.typeToSearch} none={t.newConstructor}
            options={employers.map((e) => ({ value: e, note: sitesOf(e).map((x) => x.name).join(", "), search: `${e} ${sitesOf(e).map((x) => x.name).join(" ")}` }))}
            onText={(text) => {
              setBuilder(text); setImage(null); setAdding("");
              const found = sitesOf(text);
              if (found.length === 1) setWorksite(found[0].name);
              else if (matched) setWorksite("");
            }}
            onPick={(o) => {
              setBuilder(o.value); setImage(null);
              const found = sitesOf(o.value);
              setWorksite(found.length === 1 ? found[0].name : "");
            }} />
          <Combo name="worksite_name" label={t.worksite} value={worksite} placeholder={t.typeToSearch} none={t.newWorksite}
            options={(builderKnown ? sitesOf(builder) : sites).map((x) => ({ value: x.name, note: `${x.employer} · ${x.address}`, search: x.text + " " + x.address }))}
            onText={(text) => {
              setWorksite(text); setImage(null); setAdding("");
              const found = sites.filter((x) => same(x.name, text));
              if (found.length === 1) setBuilder(found[0].employer);
            }}
            onPick={(o) => { setWorksite(o.value); setBuilder(o.note!.split(" · ")[0]); setImage(null); }} />
          <label className="field">{t.kind} *
            <select name="kind" className="input" required>
              <option value="attendance">{t.attendance}</option><option value="visit">{t.visit}</option><option value="service_request">{t.service_request}</option>
            </select>
          </label>
          <label className="field"><span>{t.activity}{star("activity")}</span>
            <input name="activity" className="input" required={need("activity")} maxLength={200} list="activities" autoComplete="off" />
          </label>
          <label className="field"><span>{t.present}{star("workers_present")}</span>
            <input name="workers_present" className="input" type="number" min={0} max={5000} required={need("workers_present")} />
          </label>
          <label className="field wide"><span>{t.notes}{star("notes")}</span>
            <input name="notes" className="input" required={need("notes")} maxLength={500} />
          </label>
        </div>
        {!matched && builder.trim() && worksite.trim() && (
          <div className="panel add-site">
            <p>{t.notInRegistry}</p>
            <label className="field wide"><span>{t.siteAddress}</span><input className="input" value={address} onChange={(e) => setAddress(e.target.value)} maxLength={300} /></label>
            <button type="button" className="btn" disabled={!online || address.trim().length < 3} onClick={() => void addSite()}>{t.addThisSite}</button>
            {adding && <p className="muted" role="status">{adding}</p>}
          </div>
        )}
        <div className="geo">
          <button type="button" className="btn" onClick={() => void takeImage()}>{image ? t.retakeImage : t.captureImage} *</button>
          <label className="link-button upload-pick">{t.takePhoto}<input type="file" className="sr-only" accept="image/*" capture="environment" onChange={(e) => { const file = e.target.files?.[0]; if (file) void takeImage(file); e.target.value = ""; }} /></label>
          {locating && <span className="muted" role="status">{locating}</span>}
          {image && (
            <figure>
              {/* eslint-disable-next-line @next/next/no-img-element -- a picture made on this device */}
              <img src={image.data} alt={t.imageTaken} width={320} height={200} />
              <figcaption className="muted">{image.lat ? `${image.lat}, ${image.lng}` : t.locationUnavailable}</figcaption>
            </figure>
          )}
          <input className="sr-only" tabIndex={-1} aria-hidden="true" required value={image ? "1" : ""} onChange={() => {}} title={t.imageRequired} />
        </div>
        <datalist id="activities">{[t.activity1, t.activity2, t.activity3].map((a) => <option key={a} value={a} />)}</datalist>
        <button className="btn btn-main">{t.save}</button>
        {saved && <p className="notice notice-ok" role="status">{saved}</p>}
      </form>
      )}
      <p className="links"><a href={link}>{t.openQueue} ({waiting} {t.waiting})</a></p>
    </>
  );
}

export function DeviceQueue({ owner, server, t, captureLink, pages }: { owner: string; server: ServerRecord[]; t: FieldText; captureLink: string; pages: { form: string; duplicates: string } }) {
  const { online, ready } = useOffline(owner);
  const { items, refresh } = useQueue(owner);
  const [records, setRecords] = useState(server);
  // After a sync the page's server list is stale; reload it when connected.
  const synced = items.filter((i) => i.state === "synced" || i.state === "conflict").map((i) => i.id).join();
  useEffect(() => setRecords(server), [server]);
  const asked = useRef("");
  const router = useRouter();
  useEffect(() => {
    // Once per change of the sent list, so a record the server list no longer shows cannot loop.
    if (!isOnline() || !synced || asked.current === synced || synced.split(",").every((id) => records.some((r) => r.id === id))) return;
    asked.current = synced;
    router.refresh();
  }, [synced, records, router]);
  const count = (state: string) => items.filter((i) => i.state === state).length;
  const rows = (c: Capture, s?: ServerRecord) => [
    [t.activity, c.activity, s?.activity], [t.present, c.workers_present, s?.workers_present], [t.location, c.lat ? `${c.lat}, ${c.lng}` : "", s && (s.lat ? `${s.lat}, ${s.lng}` : "")],
    [t.notes, c.notes, s?.notes], [t.capturedAt, new Date(c.captured_at).toLocaleString(), s && new Date(s.captured_at).toLocaleString()],
  ] as const;
  return (
    <>
      <Connection online={online} ready={ready} t={t} />
      <ul className="counts">
        {(["pending", "synced", "conflict", "error"] as const).map((s) => <li key={s} className="panel"><strong>{count(s)}</strong><span>{t[s]}</span></li>)}
      </ul>
      <div className="actions">
        <a className="btn" href={captureLink}>{t.newRecord}</a>
        <button type="button" className="btn btn-main" disabled={!online || count("pending") === 0} onClick={() => void sync(owner)}>{t.syncNow}</button>
      </div>
      {items.length === 0 && <p className="panel">{t.emptyQueue}</p>}
      <ul className="stack">
        {items.map((i) => {
          const stored = records.find((r) => r.id === i.id);
          const c = i.capture;
          if (c.type) {
            const outreach = c.type === "outreach";
            const rows: [string, string | undefined][] = outreach
              ? [[t.name_mobile, c.phone], [t.name_aadhaar, `XXXXXXXX${c.aadhaar?.slice(-4)}`], [t.name_village, [c.village, c.mandal].join(", ")], [t.cashRow, `₹${c.amount} · ${c.cash_receipt}`], [t.capturedAt, new Date(c.captured_at).toLocaleString()]]
              : [[t.permission, c.permission_ref], [t.visitDate, c.visit_date], [t.hostTrainer, `${c.site_host} · ${c.trainer}`], [t.capturedAt, new Date(c.captured_at).toLocaleString()]];
            return (
              <li key={i.id} className="panel queued">
                <div className="case-head">
                  <strong>{outreach ? c.name : c.worksite}</strong><span>{outreach ? t.purposeOutreach : t.purposeReadiness}</span>
                  <span className={`chip chip-${{ pending: "warn", synced: "ok", conflict: "bad", error: "bad" }[i.state]}`}>{i.state === "conflict" ? t.possibleDuplicate : t[i.state]}</span>
                  {i.ref && <span className="mono">{i.ref}</span>}
                </div>
                {i.error && <p className="notice notice-error" role="alert">{t[`error_${i.error}`] ?? t.error_invalid_value} {i.fields?.map((x) => t[`name_${x}`] ?? x).join(", ")}</p>}
                <dl className="kv">{rows.map(([label, x]) => <div key={label}><dt>{label}</dt><dd>{x}</dd></div>)}</dl>
                <div className="buttons">
                  {i.state === "conflict" && <a className="btn btn-main" href={pages.duplicates}>{t.openDuplicates}</a>}
                  {outreach && c.application_id && <a className="btn" href={`${pages.form}?id=${c.application_id}`}>{t.openApplication}</a>}
                  {i.state === "error" && <><button type="button" className="btn btn-small" onClick={() => void retry(i.id).then(() => sync(owner))}>{t.retry}</button><button type="button" className="btn btn-small" onClick={() => { if (confirm(t.confirmRemove)) void remove(i.id).then(refresh); }}>{t.remove}</button></>}
                </div>
              </li>
            );
          }
          return (
            <li key={i.id} className="panel queued">
              <div className="case-head">
                <strong>{i.capture.worksite}</strong>
                <span>{t[i.capture.kind]} · {t[i.capture.entry_mode]}</span>
                <span className={`chip chip-${{ pending: "warn", synced: "ok", conflict: "warn", error: "bad" }[i.state]}`}>{t[i.state]}</span>
                {i.ref && <span className="mono">{i.ref}</span>}
              </div>
              {i.error && <p className="notice notice-error" role="alert">{t[`error_${i.error}`] ?? t.error_invalid_value} {i.fields?.map((f) => t[`name_${f}`] ?? f).join(", ")}</p>}
              <div className="table-wrap">
                <table>
                  <thead><tr><th /><th>{t.onDevice}</th><th>{t.onServer}</th></tr></thead>
                  <tbody>{rows(i.capture, stored).map(([label, mine, theirs]) => <tr key={label}><th scope="row">{label}</th><td>{mine || "—"}</td><td>{stored ? theirs || (theirs === 0 ? 0 : "—") : t.notStored}</td></tr>)}</tbody>
                </table>
              </div>
              {i.state === "error" && (
                <div className="buttons">
                  <button type="button" className="btn btn-small" onClick={() => void retry(i.id).then(() => sync(owner))}>{t.retry}</button>
                  {i.error === "missing_fields" && <Complete item={i} t={t} done={refresh} owner={owner} />}
                  <button type="button" className="btn btn-small" onClick={() => { if (confirm(t.confirmRemove)) void remove(i.id).then(refresh); }}>{t.remove}</button>
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </>
  );
}

/** Fills in what a newer capture rule asks for, keeping the same record number, then sends it. */
function Complete({ item, t, owner, done }: { item: Queued & { capture: Capture }; t: FieldText; owner: string; done: () => void }) {
  return (
    <form className="complete" onSubmit={async (e) => {
      e.preventDefault();
      const added = Object.fromEntries(new FormData(e.currentTarget)) as Partial<Capture>;
      await enqueue(owner, { ...item.capture, ...added });
      done();
      void sync(owner);
    }}>
      {item.fields?.map((f) => <input key={f} name={f} className="input" required aria-label={t[`name_${f}`]} placeholder={t[`name_${f}`]} />)}
      <button className="btn btn-small btn-main">{t.completeSend}</button>
    </form>
  );
}
