"use client";

import { ChevronDown, ExternalLink, Search } from "lucide-react";
import { useMemo, useState } from "react";
import styles from "./interactive.module.css";

export type ActRow = { title: string; desc: string; group: "state" | "construction" | "other"; more?: string; pdf?: string };
type Labels = { openAct?: string; all: string; state: string; construction: string; other: string; search: string; hint: string; none: string; shown: string };

/** Filter the Acts by group, search them by word, and open one to read what it does. */
export function ActsExplorer({ acts, labels }: { acts: ActRow[]; labels: Labels }) {
  const [group, setGroup] = useState<"all" | ActRow["group"]>("all");
  const [q, setQ] = useState("");
  const [open, setOpen] = useState<string | null>(null);
  const rows = useMemo(() => {
    const words = q.trim().toLowerCase().split(/\s+/).filter(Boolean);
    return acts.filter((a) => (group === "all" || a.group === group) && words.every((w) => `${a.title} ${a.desc}`.toLowerCase().includes(w)));
  }, [acts, group, q]);
  const count = (g: ActRow["group"]) => acts.filter((a) => a.group === g).length;
  const chips: { key: "all" | ActRow["group"]; label: string; n: number }[] = [
    { key: "all", label: labels.all, n: acts.length },
    { key: "state", label: labels.state, n: count("state") },
    { key: "construction", label: labels.construction, n: count("construction") },
    { key: "other", label: labels.other, n: count("other") },
  ];

  return (
    <div className={styles.explorer}>
      <div className={styles.toolbar}>
        <div className={styles.search}>
          <Search size={18} aria-hidden="true" />
          <label htmlFor="acts-q" className="sr-only">
            {labels.search}
          </label>
          <input id="acts-q" type="search" className="input" placeholder={labels.hint} value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <div className={styles.chips} role="group" aria-label={labels.search}>
          {chips.map((c) => (
            <button key={c.key} type="button" className={styles.chip} aria-pressed={group === c.key} onClick={() => setGroup(c.key)}>
              {c.label} <span className={styles.badge}>{c.n}</span>
            </button>
          ))}
        </div>
      </div>
      <p className="small muted" aria-live="polite">
        {rows.length === 0 ? labels.none : labels.shown.replace("{n}", String(rows.length))}
      </p>
      <ul className={styles.acts}>
        {rows.map((a) => {
          const isOpen = open === a.title;
          return (
            <li key={a.title} data-open={isOpen}>
              <button type="button" aria-expanded={isOpen} onClick={() => setOpen(isOpen ? null : a.title)}>
                <span>{a.title}</span>
                <ChevronDown size={18} aria-hidden="true" />
              </button>
              <div className={styles.reveal} data-open={isOpen}>
                <div className={styles.revealInner}>
                  <p>{a.desc}</p>
                  {a.more && <p className={styles.actMore}>{a.more}</p>}
                  {a.pdf && (
                    <a className={styles.actLink} href={a.pdf} target="_blank" rel="noopener noreferrer" tabIndex={isOpen ? 0 : -1}>
                      <ExternalLink size={14} aria-hidden="true" /> {labels.openAct}
                    </a>
                  )}
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
