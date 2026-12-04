"use client";
// A button that opens its form underneath, and closes it again.
import { ChevronDown, ChevronUp } from "lucide-react";
import { useState } from "react";

export function Reveal({ label, open = false, main, children }: { label: string; open?: boolean; main?: boolean; children: React.ReactNode }) {
  const [shown, setShown] = useState(open);
  return (
    <div className={shown ? "reveal shown" : "reveal"}>
      <button type="button" className={main ? "btn btn-main" : "btn"} aria-expanded={shown} onClick={() => setShown(!shown)}>{label} {shown ? <ChevronUp aria-hidden="true" /> : <ChevronDown aria-hidden="true" />}</button>
      {shown && <div className="reveal-body">{children}</div>}
    </div>
  );
}
