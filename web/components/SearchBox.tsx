"use client";
// A search box that shows matches as you type. Enter opens the worker when only one matches.
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";

export function SearchBox({ path, initial, label, placeholder, button }: { path: string; initial: string; label: string; placeholder: string; button: string }) {
  const router = useRouter();
  const [value, setValue] = useState(initial);
  const [, start] = useTransition();
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const first = useRef(true);
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    clearTimeout(timer.current);
    timer.current = setTimeout(() => start(() => router.replace(value.trim() ? `${path}?q=${encodeURIComponent(value.trim())}` : path, { scroll: false })), 250);
    return () => clearTimeout(timer.current);
  }, [value, path, router]);
  return (
    <form method="get" action={path} className="search" role="search">
      <label htmlFor="q" className="sr-only">{label}</label>
      <input id="q" name="q" value={value} onChange={(e) => setValue(e.target.value)} placeholder={placeholder} className="input" autoComplete="off" autoFocus={!!initial} />
      <input type="hidden" name="open" value="1" />
      <button className="btn btn-main">{button}</button>
    </form>
  );
}
