// Pieces shared by the registration form and the application page: the progress line and the sheet of particulars.
import { Check } from "lucide-react";

export type Step = { label: string; note?: string; state: "done" | "now" | "next" | "stopped" };

export function Progress({ steps, label }: { steps: Step[]; label: string }) {
  return (
    <ol className="progress" aria-label={label}>
      {steps.map((s, i) => (
        <li key={s.label} data-state={s.state} aria-current={s.state === "now" ? "step" : undefined}>
          <span className="progress-dot" aria-hidden="true">{s.state === "done" ? <Check /> : i + 1}</span>
          <span className="progress-text"><strong>{s.label}</strong>{s.note && <span>{s.note}</span>}</span>
        </li>
      ))}
    </ol>
  );
}

export type SheetSection = { title: string; items: [label: string, value: React.ReactNode][]; action?: React.ReactNode };

/** Particulars in columns under a heading, so a whole application reads at a glance. */
export function Sheet({ sections }: { sections: SheetSection[] }) {
  return (
    <div className="sheet-card">
      {sections.filter((s) => s.items.length).map((s) => (
        <section key={s.title}>
          <header><h2>{s.title}</h2>{s.action}</header>
          <dl>{s.items.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value || "—"}</dd></div>)}</dl>
        </section>
      ))}
    </div>
  );
}
