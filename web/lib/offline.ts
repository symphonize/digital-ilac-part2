"use client";
// Records captured on this device. They are kept encrypted, belong to the account that captured them,
// and leave the queue only when the server has stored them.
import Dexie, { type EntityTable } from "dexie";

export type Capture = {
  id: string; worksite_id: string; worksite: string; kind: string; entry_mode: string; activity: string;
  worker_ref: string; workers_present: string; notes: string; captured_at: string;
  lat?: string; lng?: string; geo_image?: string;
  /** An outreach registration carries Form XXVII; a readiness record carries the LA-06 checklist. */
  type?: "outreach" | "readiness"; aadhaar?: string; name?: string; phone?: string; village?: string; mandal?: string; family?: string; person_id?: string; application_id?: string; cash_receipt?: string; amount?: string;
  permission_ref?: string; decision?: string; visit_date?: string; site_host?: string; trainer?: string; items?: string;
};
export type QueueState = "pending" | "synced" | "conflict" | "error";
export type Queued = { id: string; owner: string; capturedAt: string; state: QueueState; ref?: string; error?: string; fields?: string[]; iv: Uint8Array<ArrayBuffer>; data: ArrayBuffer };

// shortcut: the key stays in this browser (not exportable), which protects copied files but not a
// signed-in device; derive it from a server-issued secret per session before field use.
const db = new Dexie("ilac-field") as Dexie & { queue: EntityTable<Queued, "id">; keys: EntityTable<{ id: string; key: CryptoKey }, "id"> };
db.version(1).stores({ queue: "id, owner, state", keys: "id" });

async function key() {
  const found = await db.keys.get("device");
  if (found) return found.key;
  const made = await crypto.subtle.generateKey({ name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);
  // add() keeps the first key if two tabs create one at the same moment.
  await db.keys.add({ id: "device", key: made }).catch(() => {});
  return (await db.keys.get("device"))!.key;
}

async function seal(capture: Capture) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  return { iv, data: await crypto.subtle.encrypt({ name: "AES-GCM", iv }, await key(), new TextEncoder().encode(JSON.stringify(capture))) };
}
export async function open(item: Queued): Promise<Capture> {
  return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: "AES-GCM", iv: item.iv }, await key(), item.data)));
}

export async function enqueue(owner: string, capture: Capture) {
  await db.queue.put({ id: capture.id, owner, capturedAt: capture.captured_at, state: "pending", ...(await seal(capture)) });
}
export const queue = async (owner: string) => (await db.queue.where("owner").equals(owner).toArray()).sort((a, b) => b.capturedAt.localeCompare(a.capturedAt));
export const remove = (id: string) => db.queue.delete(id);

// A switch for showing the offline behaviour without changing browser settings: while on, records stay on the device.
let forced = false;
try { forced = typeof sessionStorage !== "undefined" && sessionStorage.getItem("ilac-offline") === "1"; } catch { /* storage may be blocked */ }
export const isForcedOffline = () => forced;
export const isOnline = () => navigator.onLine && !forced;
export function setForcedOffline(value: boolean) {
  forced = value;
  try { sessionStorage.setItem("ilac-offline", value ? "1" : "0"); } catch { /* storage may be blocked */ }
  window.dispatchEvent(new Event("ilac-connection"));
}

/** Sends everything waiting. Safe to call at any time: the server stores each record number once. */
export async function sync(owner: string) {
  if (!isOnline()) return false;
  let sent = 0;
  const run = async () => {
    // Oldest first, so of two entries for one person it is the later one that is held.
    for (const item of (await db.queue.where("owner").equals(owner).filter((q) => q.state === "pending").toArray()).sort((a, b) => a.capturedAt.localeCompare(b.capturedAt))) {
      let response: Response;
      try {
        response = await fetch("/field/sync", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ owner, record: await open(item) }) });
      } catch {
        return; // no connection after all; stays pending
      }
      if (response.status === 401 || response.status >= 500) return; // try again later
      const answer = await response.json();
      if (answer.error) { await db.queue.update(item.id, { state: "error", error: answer.error, fields: answer.fields }); continue; }
      const done = { state: answer.status === "conflict" ? "conflict" as const : "synced" as const, ref: answer.ref as string, error: undefined, fields: undefined };
      // Once the server holds an outreach entry, the device no longer keeps the whole Aadhaar number.
      const capture = await open(item);
      // Once the server holds a registration, the device keeps only what identifies it: no Aadhaar, bank details or documents.
      const kept = capture.type === "outreach" ? { id: capture.id, type: capture.type, kind: capture.kind, entry_mode: capture.entry_mode, worksite: capture.worksite, worksite_id: "", activity: "", worker_ref: "", workers_present: "", notes: "", captured_at: capture.captured_at,
        name: capture.name, phone: capture.phone, village: capture.village, mandal: capture.mandal, cash_receipt: capture.cash_receipt, amount: capture.amount, family: String(JSON.parse(capture.family || "[]").length),
        aadhaar: `XXXXXXXX${capture.aadhaar!.slice(-4)}`, person_id: answer.person_id, application_id: answer.application_id } as Capture : null;
      await db.queue.update(item.id, kept ? { ...done, ...(await seal(kept)) } : done);
      sent++;
    }
  };
  // One tab sends at a time.
  await (navigator.locks ? navigator.locks.request("ilac-sync", run) : run());
  window.dispatchEvent(new Event("ilac-queue"));
  if (sent) window.dispatchEvent(new Event("ilac-sent"));
  return true;
}

export const retry = (id: string) => db.queue.update(id, { state: "pending", error: undefined, fields: undefined });
