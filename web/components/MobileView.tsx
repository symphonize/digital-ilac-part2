"use client";
// A switch that shows the signed-in application inside a phone, where it can be used as on a mobile.
import { Smartphone, X } from "lucide-react";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

export function MobileView({ label, close }: { label: string; close: string }) {
  const path = usePathname();
  const [start, setStart] = useState<string | null>(null);
  const [inside, setInside] = useState(true);
  const [fit, setFit] = useState({ scale: 1, height: 868 });
  const dialog = useRef<HTMLDialogElement>(null);
  // Inside the phone the switch is not offered again.
  useEffect(() => {
    const framed = window.self !== window.top;
    setInside(framed);
    // The application inside the phone scrolls like a phone, without a desktop scroll bar.
    if (framed) document.documentElement.classList.add("in-phone");
  }, []);
  useEffect(() => {
    if (!start) return;
    // A phone is 410 wide and between 764 and 868 tall; the whole of it is scaled to fit, never squashed.
    const measure = () => {
      const height = Math.max(764, Math.min(868, window.innerHeight - 32));
      setFit({ height, scale: Math.min(1, (window.innerHeight - 32) / height, (window.innerWidth - 32) / 410) });
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [start]);
  useEffect(() => { if (start) dialog.current?.showModal(); }, [start]);
  if (inside) return null;
  const shut = () => { setStart(null); window.location.reload(); };
  return (
    <>
      <button type="button" className="phone-switch" role="switch" aria-checked={!!start} onClick={() => setStart(path + window.location.search)}><Smartphone aria-hidden="true" /> {label}<span className="knob" aria-hidden="true" /></button>
      {start && (
        <dialog ref={dialog} className="phone-dialog" onClose={shut}>
          <button type="button" className="btn phone-close" onClick={() => dialog.current?.close()}><X aria-hidden="true" /> {close}</button>
          <div className="phone-fit" style={{ width: 410 * fit.scale, height: fit.height * fit.scale }}>
            <div className="phone" style={{ height: fit.height, transform: `scale(${fit.scale})` }}><span className="phone-notch" aria-hidden="true" /><iframe src={start} title={label} /></div>
          </div>
        </dialog>
      )}
    </>
  );
}
