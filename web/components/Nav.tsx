"use client";
import { ChevronDown, Menu } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

export type NavLinkItem = { href: string; label: string; icon: React.ReactNode; count?: number };
export type NavEntry = NavLinkItem | { label: string; icon: React.ReactNode; items: NavLinkItem[] };

export function Nav({ items, label, menu, children }: { items: NavEntry[]; label: string; menu: string; children: React.ReactNode }) {
  const path = usePathname();
  const link = (i: NavLinkItem) => <li key={i.href}><Link href={i.href} aria-current={path === i.href ? "page" : undefined}>{i.icon}<span>{i.label}</span>{!!i.count && <b className="nav-count">{i.count}</b>}</Link></li>;
  return (
    <aside className="side">
      {children}
      {/* keyed by path so the phone menu closes after a choice */}
      <details key={path} className="side-menu">
        <summary><Menu aria-hidden="true" />{menu}</summary>
      </details>
      <nav aria-label={label}>
        <ul>
          {items.map((i) => ("items" in i ? (
            // A section opens on its own when the page shown is one of its own.
            <li key={i.label}>
              <details className="side-group" open={i.items.some((x) => x.href === path)}>
                <summary>{i.icon}<span>{i.label}</span><ChevronDown aria-hidden="true" className="side-chevron" /></summary>
                <ul>{i.items.map(link)}</ul>
              </details>
            </li>
          ) : link(i)))}
        </ul>
      </nav>
    </aside>
  );
}
