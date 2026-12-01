"use client";
import { Menu } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

export function Nav({ items, label, menu, children }: { items: { href: string; label: string; icon: React.ReactNode }[]; label: string; menu: string; children: React.ReactNode }) {
  const path = usePathname();
  return (
    <aside className="side">
      {children}
      {/* keyed by path so the phone menu closes after a choice */}
      <details key={path} className="side-menu">
        <summary><Menu aria-hidden="true" />{menu}</summary>
      </details>
      <nav aria-label={label}>
        <ul>
          {items.map((i) => (
            <li key={i.href}><Link href={i.href} aria-current={path === i.href ? "page" : undefined}>{i.icon}<span>{i.label}</span></Link></li>
          ))}
        </ul>
      </nav>
    </aside>
  );
}
