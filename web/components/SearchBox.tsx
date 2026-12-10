"use client";
// A search box that shows matches as you type. Enter opens the worker when only one matches.
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";

export function SearchBox({ path, initial, label, placeholder, button }: { path: string; initial: string; label: string; placeholder: string; button: string }) {
  const router = useRouter();
  const [value, setValue] = useState(initial);
  const [, start] = useTransition();
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => {
    setValue(initial);
    clearTimeout(timer.current);
  }, [initial]);

  useEffect(() => () => clearTimeout(timer.current), []);

  function onTextChange(next: string) {
    setValue(next);
    clearTimeout(timer.current);
    timer.current = setTimeout(
      () => start(() => router.replace(next.trim() ? `${path}?q=${encodeURIComponent(next.trim())}` : path, { scroll: false })),
      250,
    );
  }

  return (
    <form method="get" action={path} onSubmit={() => clearTimeout(timer.current)} className="search" role="search">
      <label htmlFor="q" className="sr-only">{label}</label>
      <input id="q" name="q" value={value} onChange={(e) => onTextChange(e.target.value)} placeholder={placeholder} className="input" autoComplete="off" autoFocus={!!initial} />
      <input type="hidden" name="open" value="1" />
      <button className="btn btn-main">{button}</button>
    </form>
  );
}
