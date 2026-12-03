"use client";
// The picture shown first when the site is opened. The cross closes it; it stays closed until the browser is closed.
import { X } from "lucide-react";
import { useEffect, useState } from "react";

export function WelcomeBanner({ src, alt, close }: { src: string; alt: string; close: string }) {
  const [open, setOpen] = useState(true);
  const shut = () => { document.cookie = "welcome=seen; path=/; SameSite=Lax"; setOpen(false); };
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") shut(); };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", onKey); document.body.style.overflow = ""; };
  }, [open]);
  if (!open) return null;
  return (
    <div className="welcome" role="dialog" aria-modal="true" aria-label={alt}>
      <figure>
        <img src={src} alt={alt} width={1600} height={800} />
        <button type="button" onClick={shut} aria-label={close} autoFocus><X aria-hidden="true" /></button>
      </figure>
    </div>
  );
}
