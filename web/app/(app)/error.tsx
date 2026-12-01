"use client";

/** Shown when a page cannot load, in both languages because the cause may be anywhere. */
export default function PageError({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="panel" role="alert">
      <p>This page could not be loaded. <span lang="te">ఈ పేజీని తెరవలేకపోయాము.</span></p>
      <button className="btn btn-main" onClick={reset}>Try again · <span lang="te">మళ్ళీ ప్రయత్నించండి</span></button>
    </div>
  );
}
