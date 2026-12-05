"use client";
// How the application moves on a phone: a bar of the pages used most, and everything else in a sheet behind "More".
import { LayoutGrid, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import type { NavEntry, NavLinkItem } from "./Nav";

/** The name of the page shown, for the compact header on a phone. */
export function AppTitle({ items, fallback }: { items: NavEntry[]; fallback: string }) {
  const path = usePathname();
  const page = items.flatMap((i) => ("items" in i ? i.items : [i])).find((i) => i.href === path);
  return <strong className="top-page">{page?.label ?? fallback}</strong>;
}

type Props = { tabs: NavLinkItem[]; items: NavEntry[]; labels: { tabs: string; more: string; close: string }; who: React.ReactNode; children: React.ReactNode };

export function AppBar({ tabs, items, labels, who, children }: Props) {
  const path = usePathname();
  const sheet = useRef<HTMLDialogElement>(null);
  useEffect(() => { sheet.current?.close(); }, [path]);
  useWideTables(path);
  const groups = items.filter((i) => "items" in i);
  const plain = items.filter((i): i is NavLinkItem => !("items" in i));
  const tiles = (list: NavLinkItem[]) => <ul className="app-tiles">{list.map((i) => <li key={i.href}><Link href={i.href} aria-current={path === i.href ? "page" : undefined} onClick={() => sheet.current?.close()}>{i.icon}<span>{i.label}</span>{!!i.count && <b className="nav-count">{i.count}</b>}</Link></li>)}</ul>;
  const inTabs = tabs.some((t) => t.href === path);
  const hidden = items.flatMap((i) => ("items" in i ? i.items : [i])).filter((i) => !tabs.some((t) => t.href === i.href)).reduce((n, i) => n + (i.count ?? 0), 0);
  return (
    <>
      <nav className="app-bar" aria-label={labels.tabs}>
        {tabs.map((t) => <Link key={t.href} href={t.href} aria-current={path === t.href ? "page" : undefined}>{t.icon}<span>{t.label}</span>{!!t.count && <b className="nav-count">{t.count}</b>}</Link>)}
        <button type="button" aria-haspopup="dialog" data-current={!inTabs || undefined} onClick={() => sheet.current?.showModal()}><LayoutGrid aria-hidden="true" /><span>{labels.more}</span>{!!hidden && <b className="nav-count">{hidden}</b>}</button>
      </nav>
      <dialog ref={sheet} className="app-sheet" aria-label={labels.more} onClick={(e) => { if (e.target === sheet.current) sheet.current.close(); }}>
        <div className="app-sheet-body">
          <div className="app-sheet-head">{who}<button type="button" className="app-back" aria-label={labels.close} onClick={() => sheet.current?.close()}><X aria-hidden="true" /></button></div>
          {tiles(plain)}
          {groups.map((g) => <section key={g.label}><h2>{g.label}</h2>{tiles((g as Extract<NavEntry, { items: NavLinkItem[] }>).items)}</section>)}
          {children}
        </div>
      </dialog>
    </>
  );
}

/** Each cell carries the heading of its column, and a table that does not fit its place is shown as cards. */
function useWideTables(path: string) {
  useEffect(() => {
    const main = document.getElementById("main");
    if (!main) return;
    let frame = 0;
    const arrange = () => main.querySelectorAll<HTMLTableElement>("table").forEach((table) => {
      const heads = [...table.querySelectorAll("thead th")].map((th) => th.textContent?.trim() ?? "");
      const wrap = table.closest<HTMLElement>(".table-wrap");
      if (!heads.length || !wrap || !wrap.clientWidth) return;
      table.classList.add("stacks");
      table.querySelectorAll("tbody tr").forEach((row) => [...row.children].forEach((cell, i) => { if (cell.getAttribute("data-label") !== (heads[i] ?? "")) cell.setAttribute("data-label", heads[i] ?? ""); }));
      // Measured as a table first, so it goes back to one when there is room again.
      wrap.classList.remove("stacked");
      wrap.classList.toggle("stacked", window.innerWidth <= 700 || table.scrollWidth > wrap.clientWidth + 1);
    });
    const later = () => { cancelAnimationFrame(frame); frame = requestAnimationFrame(arrange); };
    arrange();
    const watch = new MutationObserver(later);
    watch.observe(main, { childList: true, subtree: true, characterData: true });
    const size = new ResizeObserver(later);
    size.observe(main);
    return () => { watch.disconnect(); size.disconnect(); cancelAnimationFrame(frame); };
  }, [path]);
}
