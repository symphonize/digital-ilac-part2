"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./driftwall.module.css";

export type DriftImage = { src: string; alt: string };

/**
 * Drift Wall: photographs in columns that drift past in opposite directions. Only transforms are animated, the wall
 * stops while it is off screen, when hovered or focused and when the visitor asks for less motion. Each picture
 * opens the full photograph.
 */
export function DriftWall({ images, columns = 4, label }: { images: DriftImage[]; columns?: number; label: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setVisible(true);
      return;
    }
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { rootMargin: "80px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const cols = Array.from({ length: columns }, (_, c) => images.filter((_, i) => i % columns === c));

  return (
    <div ref={ref} className={`${styles.wall} ${visible ? styles.running : ""}`} role="group" aria-label={label}>
      {cols.map((items, c) => (
        <div key={c} className={styles.col} data-col={c} style={{ ["--dur" as string]: `${38 + c * 7}s` }}>
          <ul className={`${styles.track} ${c % 2 ? styles.up : styles.down}`}>
            {[0, 1].map((copy) =>
              items.map((img) => (
                <li key={`${copy}-${img.src}`} aria-hidden={copy === 1 ? true : undefined}>
                  <a href={img.src} target="_blank" rel="noopener noreferrer" tabIndex={copy === 1 ? -1 : undefined}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={img.src} alt={copy === 1 ? "" : img.alt} loading="lazy" decoding="async" width={480} height={320} />
                  </a>
                </li>
              )),
            )}
          </ul>
        </div>
      ))}
    </div>
  );
}
