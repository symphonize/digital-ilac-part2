"use client";
// The worker's bell: unread count at the top of every page, and the notices behind it.
import { Bell } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import { submit } from "@/app/(app)/actions";

export type Notice = { id: number; text: string; href: string; at: string; unread: boolean };

export function NotificationBell({ items, labels }: { items: Notice[]; labels: { title: string; empty: string; markRead: string; unread: string } }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [, start] = useTransition();
  const box = useRef<HTMLDivElement>(null);
  const count = items.filter((n) => n.unread).length;
  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false); };
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("mousedown", close); document.addEventListener("keydown", esc);
    return () => { document.removeEventListener("mousedown", close); document.removeEventListener("keydown", esc); };
  }, [open]);
  const markRead = () => start(async () => { const f = new FormData(); f.set("_action", "read_notifications"); await submit(f); router.refresh(); });
  return (
    <div className="bell" ref={box}>
      <button type="button" className="btn-quiet bell-button" aria-label={`${labels.title}${count ? `, ${count} ${labels.unread}` : ""}`} aria-expanded={open} onClick={() => setOpen(!open)}>
        <Bell aria-hidden="true" />{count > 0 && <span className="bell-count" aria-hidden="true">{count}</span>}
      </button>
      {open && (
        <div className="bell-panel" role="dialog" aria-label={labels.title}>
          <div className="bell-head"><strong>{labels.title}</strong>{count > 0 && <button type="button" className="link-button" onClick={markRead}>{labels.markRead}</button>}</div>
          {items.length === 0 ? <p className="muted">{labels.empty}</p> : (
            <ul>
              {items.map((n) => (
                <li key={n.id} className={n.unread ? "unread" : undefined}>
                  <Link href={n.href} onClick={() => setOpen(false)}>{n.text}</Link>
                  <small className="muted">{n.at}</small>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
