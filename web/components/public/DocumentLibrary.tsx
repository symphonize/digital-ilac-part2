"use client";

import { Download, ExternalLink, FileSpreadsheet, FileText, Search } from "lucide-react";
import { useMemo, useState } from "react";
import styles from "./interactive.module.css";

export type DocItem = { title: string; open: string; download: string; ext: string; group: string; fresh?: boolean };
export type DocGroupInfo = { key: string; label: string; note: string };
type Labels = { all: string; search: string; hint: string; none: string; shown: string; open: string; download: string; fresh: string; showAll: string; showFewer: string };

const FIRST = 9;

/** The Department's documents as cards: filter by group, search by word, open or download each file. */
export function DocumentLibrary({ items, groups, labels }: { items: DocItem[]; groups: DocGroupInfo[]; labels: Labels }) {
  const [group, setGroup] = useState("all");
  const [q, setQ] = useState("");
  const [expanded, setExpanded] = useState(false);
  const rows = useMemo(() => {
    const words = q.trim().toLowerCase().split(/\s+/).filter(Boolean);
    return items.filter((d) => (group === "all" || d.group === group) && words.every((w) => d.title.toLowerCase().includes(w)));
  }, [items, group, q]);
  const searching = q.trim() !== "";
  const visible = expanded || searching || group !== "all" ? rows : rows.slice(0, FIRST);
  const note = groups.find((g) => g.key === group)?.note;
  const count = (k: string) => items.filter((d) => d.group === k).length;

  return (
    <div className={styles.explorer}>
      <div className={styles.toolbar}>
        <div className={styles.search}>
          <Search size={18} aria-hidden="true" />
          <label htmlFor="docs-q" className="sr-only">
            {labels.search}
          </label>
          <input id="docs-q" type="search" className="input" placeholder={labels.hint} value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <div className={styles.chips} role="group" aria-label={labels.search}>
          <button type="button" className={styles.chip} aria-pressed={group === "all"} onClick={() => setGroup("all")}>
            {labels.all} <span className={styles.badge}>{items.length}</span>
          </button>
          {groups.map((g) => (
            <button key={g.key} type="button" className={styles.chip} aria-pressed={group === g.key} onClick={() => setGroup(g.key)}>
              {g.label} <span className={styles.badge}>{count(g.key)}</span>
            </button>
          ))}
        </div>
      </div>
      {note && <p className="muted mb-0">{note}</p>}
      <p className="small muted mb-0" aria-live="polite">
        {rows.length === 0 ? labels.none : labels.shown.replace("{n}", String(rows.length))}
      </p>
      <ul className={styles.docs}>
        {visible.map((d) => {
          const Icon = d.ext.startsWith("xls") ? FileSpreadsheet : FileText;
          return (
            <li key={d.open}>
              <span className={styles.docIcon} data-ext={d.ext}>
                <Icon size={22} aria-hidden="true" />
                <small>{d.ext.toUpperCase()}</small>
              </span>
              <span className={styles.docTitle}>
                {d.title}
                {d.fresh && <span className={styles.fresh}>{labels.fresh}</span>}
              </span>
              <span className={styles.docAct}>
                <a className="btn btn-sm" href={d.open} target="_blank" rel="noopener noreferrer">
                  <ExternalLink size={14} aria-hidden="true" /> {labels.open}
                </a>
                <a className="btn btn-sm" href={d.download} rel="noopener noreferrer" aria-label={`${labels.download}: ${d.title}`}>
                  <Download size={14} aria-hidden="true" />
                </a>
              </span>
            </li>
          );
        })}
      </ul>
      {!searching && group === "all" && rows.length > FIRST && (
        <button type="button" className="btn" onClick={() => setExpanded((v) => !v)}>
          {expanded ? labels.showFewer : labels.showAll.replace("{n}", String(rows.length))}
        </button>
      )}
    </div>
  );
}
