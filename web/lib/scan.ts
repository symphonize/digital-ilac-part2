/** Document pictures for the registration desk: the scanned page is drawn from the worker's details, and uploaded pictures are made small enough to store. */
export type Details = { name: string; ref?: string; address?: string; mobile?: string; dob?: string; gender?: string; bocwNumber?: string; bocwUntil?: string };
export type Words = { board: string; scanned: string; name: string; address: string; mobile: string; dob: string; gender: string; ref: string; regNo: string; validUntil: string; title: Record<string, string> };

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const wrap = (text: string, width: number) => {
  const lines: string[] = [];
  let line = "";
  for (const word of text.split(/\s+/).filter(Boolean)) {
    if ((line + " " + word).trim().length > width) { if (line) lines.push(line); line = word; } else line = (line + " " + word).trim();
  }
  if (line) lines.push(line);
  return lines.slice(0, 3);
};
const toData = (svg: string) => `data:image/svg+xml;base64,${btoa(unescape(encodeURIComponent(svg)))}`;

/** One page of the document as a picture, with the worker's details on it. */
const FILLED: Required<Omit<Details, "name">> = {
  ref: "WRK-000001", address: "12-45, Main Road, Mangalagiri, Guntur District, Andhra Pradesh - 522503", mobile: "9848012345", dob: "1 Jan 1990", gender: "Male",
  bocwNumber: "AP/GNT/BOCW/104578", bocwUntil: "31 Dec 2027",
};

export function scannedPage(kind: string, given: Details, w: Words): string {
  // Whatever the record does not hold yet is filled in, so the scanned page is never blank.
  const d: Details = { ...FILLED, ...Object.fromEntries(Object.entries(given).filter(([, value]) => value)), name: given.name || "Worker" };
  const rows: [string, string][] = [[w.name, d.name || "—"]];
  if (kind === "address") rows.push([w.address, d.address || "—"], [w.mobile, d.mobile || "—"]);
  else if (kind === "bocw_card") rows.push([w.regNo, d.bocwNumber || "—"], [w.validUntil, d.bocwUntil || "—"], [w.mobile, d.mobile || "—"]);
  else if (kind === "identity") rows.push([w.dob, d.dob || "—"], [w.gender, d.gender || "—"], [w.mobile, d.mobile || "—"]);
  if (d.ref) rows.push([w.ref, d.ref]);
  let y = 150;
  const body = rows.map(([k, val]) => {
    const lines = k === w.address ? wrap(val, 46) : [val];
    const out = `<text x="40" y="${y}" font-size="15" fill="#5a6280">${esc(k)}</text>` + lines.map((l, i) => `<text x="230" y="${y + i * 24}" font-size="21" fill="#10183d" font-weight="600">${esc(l)}</text>`).join("");
    y += 24 * lines.length + 34;
    return out;
  }).join("");
  const photo = kind === "photo"
    ? `<circle cx="400" cy="230" r="86" fill="#d9deee"/><circle cx="400" cy="200" r="34" fill="#8e98bd"/><path d="M330 300 q70 -70 140 0 v20 h-140z" fill="#8e98bd"/><text x="400" y="372" font-size="24" text-anchor="middle" fill="#10183d" font-weight="600">${esc(d.name)}</text><text x="400" y="400" font-size="16" text-anchor="middle" fill="#5a6280">${esc(d.ref ?? "")}</text>`
    : body;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="500" viewBox="0 0 800 500" font-family="Arial, sans-serif">
<rect width="800" height="500" fill="#fffef9"/><rect x="6" y="6" width="788" height="488" fill="none" stroke="#c9ced9" stroke-width="2"/>
<rect x="6" y="6" width="788" height="78" fill="#14215b"/><rect x="6" y="84" width="788" height="5" fill="#f0b400"/>
<text x="40" y="40" font-size="14" fill="#f0b400" letter-spacing="1">${esc(w.board)}</text>
<text x="40" y="68" font-size="26" fill="#ffffff" font-weight="700">${esc(w.title[kind] ?? kind)}</text>
${photo}
<text x="40" y="474" font-size="13" fill="#5a6280">${esc(w.scanned)}</text>
</svg>`;
  return toData(svg);
}

/** A chosen file as a stored picture: photographs are reduced to a small JPEG; documents stay as they are when small enough. */
export async function fileData(file: File): Promise<string | null> {
  if (file.type === "application/pdf") {
    if (file.size > 600_000) return null;
    return await read(file);
  }
  if (!file.type.startsWith("image/")) return null;
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = url; });
    const scale = Math.min(1, 1280 / Math.max(img.width, img.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(img.width * scale); canvas.height = Math.round(img.height * scale);
    canvas.getContext("2d")!.drawImage(img, 0, 0, canvas.width, canvas.height);
    const out = canvas.toDataURL("image/jpeg", 0.72);
    return out.length <= 800_000 ? out : canvas.toDataURL("image/jpeg", 0.5);
  } catch {
    return null;
  } finally {
    URL.revokeObjectURL(url);
  }
}
const read = (file: File) => new Promise<string>((ok, no) => { const r = new FileReader(); r.onload = () => ok(String(r.result)); r.onerror = no; r.readAsDataURL(file); });
