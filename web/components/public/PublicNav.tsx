"use client";
import { Menu } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import styles from "./shell.module.css";

export function PublicNav({ items, label }: { items: [href: string, text: string][]; label: string }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  return (
    <nav className={styles.nav} aria-label={label}>
      <div className={`container ${styles.navInner}`}>
        <button type="button" className={styles.navToggle} aria-expanded={open} onClick={() => setOpen((v) => !v)}><Menu aria-hidden="true" /> {label}</button>
        <ul className={styles.navList} data-open={open}>
          {items.map(([href, text]) => <li key={href} className={href === "/signin" ? "nav-action" : undefined}><Link href={href} aria-current={path === href ? "page" : undefined} onClick={() => setOpen(false)}>{text}</Link></li>)}
        </ul>
      </div>
    </nav>
  );
}
