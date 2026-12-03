"use client";

import { CheckCircle2, CircleAlert } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import styles from "./interactive.module.css";

export type RegisterCheckLabels = {
  title: string; lede: string; age: string; days: string; ok: string; ageNo: string; daysNo: string; note: string; action: string; idle: string;
};

/** A small calculator for the Board's two conditions: age 18 to 60 and 90 days of work in the last 12 months. */
export function RegisterCheck({ labels }: { labels: RegisterCheckLabels }) {
  const [age, setAge] = useState("");
  const [days, setDays] = useState("");
  const a = age === "" ? null : Number(age);
  const d = days === "" ? null : Number(days);
  const ageOk = a !== null && a >= 18 && a < 60;
  const daysOk = d !== null && d >= 90;
  const ready = a !== null && d !== null;
  const pct = Math.min(100, Math.round(((d ?? 0) / 90) * 100));

  return (
    <section className={styles.check} aria-labelledby="reg-check-h">
      <h2 id="reg-check-h" className="h3">
        {labels.title}
      </h2>
      <p className="muted">{labels.lede}</p>
      <div className={styles.checkFields}>
        <div className="field">
          <label htmlFor="rc-age">{labels.age}</label>
          <input id="rc-age" className="input" type="number" inputMode="numeric" min={0} max={120} value={age} onChange={(e) => setAge(e.target.value)} />
        </div>
        <div className="field">
          <label htmlFor="rc-days">{labels.days}</label>
          <input id="rc-days" className="input" type="number" inputMode="numeric" min={0} max={366} value={days} onChange={(e) => setDays(e.target.value)} />
          <div className={styles.meter} aria-hidden="true">
            <span style={{ width: `${pct}%` }} data-full={daysOk ? "1" : "0"} />
          </div>
        </div>
      </div>
      <div className={styles.checkResult} aria-live="polite">
        {!ready && <p className="muted mb-0">{labels.idle}</p>}
        {ready && ageOk && daysOk && (
          <p className={styles.good}>
            <CheckCircle2 size={20} aria-hidden="true" />
            {labels.ok}
          </p>
        )}
        {ready && !ageOk && (
          <p className={styles.bad}>
            <CircleAlert size={20} aria-hidden="true" />
            {labels.ageNo}
          </p>
        )}
        {ready && !daysOk && (
          <p className={styles.bad}>
            <CircleAlert size={20} aria-hidden="true" />
            {labels.daysNo}
          </p>
        )}
      </div>
      <div className="row">
        <Link className="btn btn-primary" href="/contact">
          {labels.action}
        </Link>
        <span className="small muted">{labels.note}</span>
      </div>
    </section>
  );
}
