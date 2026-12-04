"use client";
// Sends what waits on the device as soon as a connection returns, whichever page the officer is on,
// and brings the menu's duplicate count up to date.
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { sync } from "@/lib/offline";

export function OfflineSync({ owner }: { owner: string }) {
  const router = useRouter();
  useEffect(() => {
    const send = () => void sync(owner);
    const sent = () => router.refresh();
    send();
    window.addEventListener("online", send);
    window.addEventListener("ilac-connection", send);
    window.addEventListener("ilac-sent", sent);
    return () => { window.removeEventListener("online", send); window.removeEventListener("ilac-connection", send); window.removeEventListener("ilac-sent", sent); };
  }, [owner, router]);
  return null;
}
