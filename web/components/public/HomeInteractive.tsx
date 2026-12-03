"use client";

import { Building2, CalendarDays, FileCheck2, HardHat, MapPin, Phone, Users, type LucideIcon } from "lucide-react";
import { useId, useState } from "react";
import styles from "./home.module.css";

const LOCUS_ICONS: Record<string, LucideIcon> = { "L-1": Building2, "L-2": HardHat, "L-3": Users, "L-4": CalendarDays, "L-5": Phone, "L-6": FileCheck2 };

export function LociExplorer({ loci }: { loci: { code: string; name: string; services: string }[] }) {
  const [open, setOpen] = useState(loci[0]?.code ?? "");
  const cur = loci.find((l) => l.code === open);
  return (
    <div className={styles.loci}>
      <div className={styles.lociGrid}>
        {loci.map((l) => {
          const I = LOCUS_ICONS[l.code] ?? MapPin;
          return (
            <button key={l.code} type="button" className={styles.locus} aria-pressed={open === l.code} onClick={() => setOpen(l.code)}>
              <I size={26} aria-hidden="true" />
              <span className={styles.locusCode}>{l.code}</span>
              <span>{l.name}</span>
            </button>
          );
        })}
      </div>
      {cur && (
        <div className={styles.locusDetail} aria-live="polite">
          <strong>
            {cur.code} {cur.name}
          </strong>
          <ul>
            {cur.services.split(",").map((x) => (
              <li key={x}>{x.trim()}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

export function CentreFinder({ districts, label }: { districts: { code: string; name: string; centres: { name: string; address: string; phone: string | null }[] }[]; label: string }) {
  const [d, setD] = useState(districts[0]?.code ?? "");
  const id = useId();
  const cur = districts.find((x) => x.code === d);
  return (
    <div className={styles.finder}>
      <div className={styles.districtTabs} role="radiogroup" aria-labelledby={`${id}-l`}>
        <span id={`${id}-l`} className="sr-only">
          {label}
        </span>
        {districts.map((x) => (
          <button key={x.code} type="button" role="radio" aria-checked={d === x.code} className={styles.districtTab} onClick={() => setD(x.code)}>
            {x.name}
          </button>
        ))}
      </div>
      <ul className={styles.centreCards}>
        {cur?.centres.map((c) => (
          <li key={c.name} className={styles.centreCard}>
            <Building2 size={22} aria-hidden="true" />
            <div>
              <strong>{c.name}</strong>
              <div className="small">{c.address}</div>
              {c.phone && (
                <div className="small">
                  <Phone size={14} aria-hidden="true" /> {c.phone}
                </div>
              )}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
