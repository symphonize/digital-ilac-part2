"use client";
// Records captured on this device. They are kept encrypted, belong to the account that captured them,
// and leave the queue only when the server has stored them.
import Dexie, { type EntityTable } from "dexie";

export type Capture = {
  id: string; worksite_id: string; worksite: string; kind: string; entry_mode: string; activity: string;
  worker_ref: string; workers_present: string; notes: string; captured_at: string;
  lat?: string; lng?: string; geo_image?: string;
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
  const run = async () => {
    for (const item of await db.queue.where("owner").equals(owner).filter((q) => q.state === "pending").toArray()) {
      let response: Response;
      try {
        response = await fetch("/field/sync", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ owner, record: await open(item) }) });
      } catch {
        return; // no connection after all; stays pending
      }
      if (response.status === 401 || response.status >= 500) return; // try again later
      const answer = await response.json();
      await db.queue.update(item.id, answer.error
        ? { state: "error", error: answer.error, fields: answer.fields }
        : { state: answer.status === "conflict" ? "conflict" : "synced", ref: answer.ref, error: undefined, fields: undefined });
    }
  };
  // One tab sends at a time.
  await (navigator.locks ? navigator.locks.request("ilac-sync", run) : run());
  window.dispatchEvent(new Event("ilac-queue"));
  return true;
}

export const retry = (id: string) => db.queue.update(id, { state: "pending", error: undefined, fields: undefined });
