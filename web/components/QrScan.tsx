"use client";
// Opens a worker from the QR code on the e-card or acknowledgement: the camera reads it, or the code is typed or typed by a scanner.
import { QrCode } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

type Reader = { detect: (source: HTMLVideoElement) => Promise<{ rawValue: string }[]> };
declare const BarcodeDetector: (new (options: { formats: string[] }) => Reader) | undefined;

export function QrScan({ path, text }: { path: string; text: { scan: string; close: string; code: string; open: string; hint: string; noCamera: string; scanning: string } }) {
  const router = useRouter();
  const [on, setOn] = useState(false);
  const [message, setMessage] = useState("");
  const video = useRef<HTMLVideoElement>(null);
  const go = (raw: string) => {
    const ref = raw.trim().replace(/^ILAC:/i, "");
    if (ref) router.push(`${path}?q=${encodeURIComponent(ref)}&open=1`);
  };
  useEffect(() => {
    if (!on) return;
    let stream: MediaStream | undefined; let stopped = false;
    void (async () => {
      if (typeof BarcodeDetector === "undefined" || !navigator.mediaDevices?.getUserMedia) return setMessage(text.noCamera);
      try {
        const reader = new BarcodeDetector({ formats: ["qr_code"] });
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
        if (!video.current) return;
        video.current.srcObject = stream; await video.current.play();
        setMessage(text.scanning);
        while (!stopped) {
          const found = await reader.detect(video.current).catch(() => []);
          if (found[0]) { go(found[0].rawValue); return; }
          await new Promise((r) => setTimeout(r, 300));
        }
      } catch { setMessage(text.noCamera); }
    })();
    return () => { stopped = true; stream?.getTracks().forEach((t) => t.stop()); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [on]);
  return (
    <>
      <button type="button" className="btn" onClick={() => setOn(!on)} aria-expanded={on}><QrCode aria-hidden="true" /> {on ? text.close : text.scan}</button>
      {on && (
        <div className="panel qr-scan">
          <video ref={video} muted playsInline aria-label={text.scan} />
          {message && <p className="muted" role="status">{message}</p>}
          <form onSubmit={(e) => { e.preventDefault(); go(String(new FormData(e.currentTarget).get("code") ?? "")); }} className="search">
            <label htmlFor="qr-code" className="sr-only">{text.code}</label>
            <input id="qr-code" name="code" className="input" placeholder={text.hint} autoComplete="off" autoFocus />
            <button className="btn btn-main">{text.open}</button>
          </form>
        </div>
      )}
    </>
  );
}
