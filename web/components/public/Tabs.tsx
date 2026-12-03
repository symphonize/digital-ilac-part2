"use client";

import { useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import styles from "./interactive.module.css";

export type TabItem = { key: string; label: string; badge?: string | number; content: ReactNode };

/** Accessible tabs: arrow keys, Home and End move between tabs. Panels are rendered by the server and passed in. */
export function Tabs({ items, label, initial }: { items: TabItem[]; label: string; initial?: string }) {
  const id = useId();
  const [active, setActive] = useState(initial ?? items[0]?.key ?? "");
  const refs = useRef<Record<string, HTMLButtonElement | null>>({});

  function onKey(e: KeyboardEvent, i: number) {
    const last = items.length - 1;
    const to = e.key === "ArrowRight" ? (i === last ? 0 : i + 1) : e.key === "ArrowLeft" ? (i === 0 ? last : i - 1) : e.key === "Home" ? 0 : e.key === "End" ? last : -1;
    if (to < 0) return;
    e.preventDefault();
    const k = items[to].key;
    setActive(k);
    refs.current[k]?.focus();
  }

  return (
    <div className={styles.tabs}>
      <div role="tablist" aria-label={label} className={styles.tabList}>
        {items.map((it, i) => (
          <button
            key={it.key}
            ref={(el) => {
              refs.current[it.key] = el;
            }}
            role="tab"
            type="button"
            id={`${id}-t-${it.key}`}
            aria-selected={active === it.key}
            aria-controls={`${id}-p-${it.key}`}
            tabIndex={active === it.key ? 0 : -1}
            className={styles.tab}
            onClick={() => setActive(it.key)}
            onKeyDown={(e) => onKey(e, i)}
          >
            {it.label}
            {it.badge !== undefined && <span className={styles.badge}>{it.badge}</span>}
          </button>
        ))}
      </div>
      {items.map((it) => (
        <div key={it.key} role="tabpanel" id={`${id}-p-${it.key}`} aria-labelledby={`${id}-t-${it.key}`} hidden={active !== it.key} className={styles.panel} tabIndex={0}>
          {it.content}
        </div>
      ))}
    </div>
  );
}
