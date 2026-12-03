"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import styles from "./home.module.css";

const SHOW_MS = 6000;

/**
 * The home page hero: one full-width picture at a time that crossfades into the next (6 seconds each, a 1.2 second
 * fade), with the heading, text and Sign in button standing still on top. One timer drives it. It pauses while the
 * pointer is over the hero or the tab is hidden, restarts after a dot is pressed, and does not move for visitors who
 * ask for less motion.
 */
export function HeroCarousel({ images, dotLabel, children }: { images: string[]; dotLabel: string; children: ReactNode }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [run, setRun] = useState(0); // changes when a dot is pressed, so the timer starts again
  const hidden = useRef(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const on = () => setReduced(mq.matches);
    mq.addEventListener("change", on);
    const vis = () => {
      hidden.current = document.hidden;
    };
    document.addEventListener("visibilitychange", vis);
    return () => {
      mq.removeEventListener("change", on);
      document.removeEventListener("visibilitychange", vis);
    };
  }, []);

  useEffect(() => {
    if (paused || reduced || images.length < 2) return;
    const id = window.setInterval(() => {
      if (!hidden.current) setIndex((i) => (i + 1) % images.length);
    }, SHOW_MS);
    return () => window.clearInterval(id);
  }, [paused, reduced, images.length, run]);

  // Fetch the next picture before it is needed, so the fade never shows a gap.
  useEffect(() => {
    if (images.length < 2) return;
    const img = new Image();
    img.src = images[(index + 1) % images.length];
  }, [index, images]);

  const pick = useCallback((i: number) => {
    setIndex(i);
    setRun((r) => r + 1);
  }, []);

  return (
    <div className={styles.stage} onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
      <ul className={styles.slides} aria-hidden="true">
        {images.map((src, i) => (
          <li key={src} data-active={i === index ? "true" : undefined}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={src} alt="" width={1600} height={900} loading={i === 0 ? "eager" : "lazy"} decoding="async" fetchPriority={i === 0 ? "high" : "low"} draggable={false} />
          </li>
        ))}
      </ul>
      <div className={styles.stageBody}>{children}</div>
      {images.length > 1 && (
        <div className={styles.dots} role="group" aria-label={dotLabel}>
          {images.map((_, i) => (
            <button key={i} type="button" className={styles.dot} aria-label={`${dotLabel} ${i + 1}`} aria-current={i === index ? "true" : undefined} onClick={() => pick(i)} />
          ))}
        </div>
      )}
    </div>
  );
}
