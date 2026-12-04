"use client";
// A switch that shows the signed-in application inside a phone, where it can be used as on a mobile.
import { Smartphone, X } from "lucide-react";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

export function MobileView({ label, close }: { label: string; close: string }) {
  const path = usePathname();
  const [start, setStart] = useState<string | null>(null);
  const [inside, setInside] = useState(true);
  const dialog = useRef<HTMLDialogElement>(null);
  // Inside the phone the switch is not offered again.
  useEffect(() => setInside(window.self !== window.top), []);
  useEffect(() => { if (start) dialog.current?.showModal(); }, [start]);
  if (inside) return null;
  const shut = () => { setStart(null); window.location.reload(); };
  return (
    <>
      <button type="button" className="phone-switch" role="switch" aria-checked={!!start} onClick={() => setStart(path + window.location.search)}><Smartphone aria-hidden="true" /> {label}<span className="knob" aria-hidden="true" /></button>
      {start && (
        <dialog ref={dialog} className="phone-dialog" onClose={shut}>
          <button type="button" className="btn phone-close" onClick={() => dialog.current?.close()}><X aria-hidden="true" /> {close}</button>
          <div className="phone"><span className="phone-notch" aria-hidden="true" /><iframe src={start} title={label} /></div>
        </dialog>
      )}
    </>
  );
}
