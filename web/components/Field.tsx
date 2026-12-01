"use client";
// Offline capture (S17) and the device queue with reconciliation (S18).
import { Wifi, WifiOff } from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { type Capture, enqueue, open, queue, type Queued, remove, retry, sync } from "@/lib/offline";

export type FieldText = Record<string, string>;
export type ServerRecord = { id: string; ref: string; activity: string | null; worker_ref: string | null; workers_present: number | null; notes: string | null; captured_at: string; received_at: string; status: string };

const PAGES = ["/field-capture", "/sync-and-reconciliation"];

/** Registers the offline worker, saves this page and its files, and sends the queue whenever a connection returns. */
function useOffline(owner: string) {
  const [online, setOnline] = useState(true);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const update = () => { setOnline(navigator.onLine); if (navigator.onLine) void sync(owner); };
    update();
    window.addEventListener("online", update);
    window.addEventListener("offline", update);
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
      await (await caches.open("ilac-files")).addAll([...new Set(files)]);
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
    return () => { window.removeEventListener("online", update); window.removeEventListener("offline", update); clearInterval(timer); };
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
      <span>{ready ? t.offlineReady : t.offlinePreparing}</span>
    </p>
  );
}

export function FieldCapture({ owner, sites, required, version, workers, t, link }: {
  owner: string; sites: { id: string; text: string; name: string }[]; required: string[]; version: number;
  workers: { ref: string; text: string }[]; t: FieldText; link: string;
}) {
  const { online, ready } = useOffline(owner);
  const { items, refresh } = useQueue(owner);
  const [saved, setSaved] = useState("");
  const need = (name: string) => required.includes(name);
  const star = (name: string) => need(name) && <span className="req" aria-hidden="true"> *</span>;
  const waiting = items.filter((i) => i.state === "pending").length;

  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const value = (name: string) => String(new FormData(form).get(name) ?? "").trim();
    const site = sites.find((s) => s.id === value("worksite_id"))!;
    const capture: Capture = {
      id: crypto.randomUUID(), worksite_id: site.id, worksite: site.name, kind: value("kind"), entry_mode: value("entry_mode"),
      activity: value("activity"), worker_ref: value("worker_ref"), workers_present: value("workers_present"), notes: value("notes"),
      captured_at: new Date().toISOString(),
    };
    try {
      await enqueue(owner, capture);
    } catch {
      return setSaved(t.deviceFailed); // the form keeps what was typed
    }
    form.reset();
    await refresh();
    setSaved(navigator.onLine ? t.savedSending : t.savedOffline);
    void sync(owner);
  }

  return (
    <>
      <Connection online={online} ready={ready} t={t} />
      <form onSubmit={save} className="panel">
        <p className="muted">{t.rule.replace("{version}", String(version))}</p>
        <div className="form-grid">
          <label className="field">{t.worksite} *
            <select name="worksite_id" className="input" required defaultValue={sites.length === 1 ? sites[0].id : ""}>
              <option value="" disabled>{t.choose}</option>
              {sites.map((s) => <option key={s.id} value={s.id}>{s.text}</option>)}
            </select>
          </label>
          <label className="field">{t.kind} *
            <select name="kind" className="input" required>
              <option value="attendance">{t.attendance}</option><option value="visit">{t.visit}</option><option value="service_request">{t.service_request}</option>
            </select>
          </label>
          <label className="field">{t.entryMode} *
            <select name="entry_mode" className="input" required><option value="device">{t.device}</option><option value="paper">{t.paper}</option></select>
          </label>
          <label className="field"><span>{t.activity}{star("activity")}</span>
            <input name="activity" className="input" required={need("activity")} maxLength={200} list="activities" autoComplete="off" />
          </label>
          <label className="field"><span>{t.worker}{star("worker_ref")}</span>
            <select name="worker_ref" className="input" required={need("worker_ref")} defaultValue="">
              <option value="">{t.noWorker}</option>
              {workers.map((w) => <option key={w.ref} value={w.ref}>{w.text}</option>)}
            </select>
          </label>
          <label className="field"><span>{t.present}{star("workers_present")}</span>
            <input name="workers_present" className="input" type="number" min={0} max={5000} required={need("workers_present")} />
          </label>
          <label className="field wide"><span>{t.notes}{star("notes")}</span>
            <input name="notes" className="input" required={need("notes")} maxLength={500} />
          </label>
        </div>
        <datalist id="activities">{[t.activity1, t.activity2, t.activity3].map((a) => <option key={a} value={a} />)}</datalist>
        <button className="btn btn-main">{t.save}</button>
        {saved && <p className="notice notice-ok" role="status">{saved}</p>}
      </form>
      <p className="links"><a href={link}>{t.openQueue} ({waiting} {t.waiting})</a></p>
    </>
  );
}

export function DeviceQueue({ owner, server, t, captureLink }: { owner: string; server: ServerRecord[]; t: FieldText; captureLink: string }) {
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
    if (!navigator.onLine || !synced || asked.current === synced || synced.split(",").every((id) => records.some((r) => r.id === id))) return;
    asked.current = synced;
    router.refresh();
  }, [synced, records, router]);
  const count = (state: string) => items.filter((i) => i.state === state).length;
  const rows = (c: Capture, s?: ServerRecord) => [
    [t.activity, c.activity, s?.activity], [t.worker, c.worker_ref, s?.worker_ref], [t.present, c.workers_present, s?.workers_present],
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
