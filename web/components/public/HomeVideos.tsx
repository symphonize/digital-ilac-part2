"use client";

import { Play } from "lucide-react";
import { useState } from "react";
import styles from "./home.module.css";

export type HomeVideo = { id: string; title: string; note: string; src: string; poster: string };

/**
 * Videos from the Labour Department's site. Nothing is downloaded until a visitor presses play, so the home page stays
 * light; the video then loads from the Department's server. If it cannot be played, a link opens it there.
 */
export function HomeVideos({ videos, playLabel, failLabel }: { videos: HomeVideo[]; playLabel: string; failLabel: string }) {
  const [active, setActive] = useState<string | null>(null);
  const [failed, setFailed] = useState<Record<string, boolean>>({});
  return (
    <ul className={styles.videos}>
      {videos.map((v) => (
        <li key={v.id}>
          <div className={styles.videoFrame}>
            {active === v.id && !failed[v.id] ? (
              <video src={v.src} poster={v.poster} controls autoPlay playsInline preload="metadata" onError={() => setFailed((f) => ({ ...f, [v.id]: true }))} />
            ) : (
              <button type="button" className={styles.videoPoster} onClick={() => setActive(v.id)} aria-label={`${playLabel}: ${v.title}`}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={v.poster} alt="" loading="lazy" decoding="async" width={640} height={360} />
                <span className={styles.playDisc}>
                  <Play size={30} aria-hidden="true" />
                </span>
              </button>
            )}
          </div>
          <strong>{v.title}</strong>
          <span className={styles.videoNote}>{v.note}</span>
          {failed[v.id] && (
            <a href={v.src} target="_blank" rel="noopener noreferrer">
              {failLabel}
            </a>
          )}
        </li>
      ))}
    </ul>
  );
}
