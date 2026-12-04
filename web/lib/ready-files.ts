/** The file attached by one press of Upload: drawn in the browser from the worker's name. */
export type FileKind = "photo" | "signature" | "declaration" | "old_card";

function picture(width: number, height: number, draw: (c: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement("canvas");
  canvas.width = width; canvas.height = height;
  const c = canvas.getContext("2d")!;
  c.fillStyle = "#fff"; c.fillRect(0, 0, width, height);
  c.textAlign = "center";
  draw(c);
  return canvas.toDataURL("image/jpeg", 0.8);
}

/** A one-page PDF with a few lines of plain Latin text. */
function pdf(lines: string[]) {
  const clean = (s: string) => s.replace(/[^\x20-\x7e]/g, "").replace(/[\\()]/g, "\\$&");
  const stream = `BT /F1 13 Tf 60 780 Td 20 TL ${lines.map((l) => `(${clean(l)}) '`).join(" ")} ET`;
  const objects = ["<</Type/Catalog/Pages 2 0 R>>", "<</Type/Pages/Kids[3 0 R]/Count 1>>", "<</Type/Page/Parent 2 0 R/MediaBox[0 0 595 842]/Resources<</Font<</F1 5 0 R>>>>/Contents 4 0 R>>",
    `<</Length ${stream.length}>>stream\n${stream}\nendstream`, "<</Type/Font/Subtype/Type1/BaseFont/Helvetica>>"];
  let out = "%PDF-1.4\n";
  const at = objects.map((body, i) => { const here = out.length; out += `${i + 1} 0 obj${body}endobj\n`; return here; });
  const xref = out.length;
  out += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n${at.map((n) => `${String(n).padStart(10, "0")} 00000 n \n`).join("")}trailer<</Size ${objects.length + 1}/Root 1 0 R>>\nstartxref\n${xref}\n%%EOF`;
  return `data:application/pdf;base64,${btoa(out)}`;
}

export function readyFile(kind: FileKind, name: string, oldId: string): { data: string; name: string } {
  const who = name || "Worker";
  if (kind === "declaration") return {
    name: "self-declaration.pdf",
    data: pdf(["SELF-DECLARATION OF 90 DAYS OF CONSTRUCTION WORK", "", `Name of worker: ${who}`, "I worked as a construction worker for not less than 90 days", "during the preceding twelve months.", "", "Signature of worker: ______________", "Authenticated by (Panchayat Secretary / VRO /", "trade union President or Secretary): ______________"]),
  };
  if (kind === "signature") return { name: "signature.jpg", data: picture(480, 160, (c) => { c.fillStyle = "#14215b"; c.font = "italic 38px cursive"; c.fillText(who, 240, 95, 440); }) };
  if (kind === "photo") return {
    name: "photo.jpg",
    data: picture(320, 400, (c) => { c.fillStyle = "#dbe3f3"; c.fillRect(0, 0, 320, 400); c.fillStyle = "#8e98bd"; c.beginPath(); c.arc(160, 160, 72, 0, 7); c.fill(); c.beginPath(); c.arc(160, 400, 130, Math.PI, 0); c.fill(); }),
  };
  return { name: "old-id-card.jpg", data: picture(600, 380, (c) => { c.fillStyle = "#14215b"; c.fillRect(0, 0, 600, 70); c.fillStyle = "#fff"; c.font = "bold 24px sans-serif"; c.fillText("APBOCWWB", 300, 45); c.fillStyle = "#14215b"; c.font = "26px sans-serif"; c.fillText(who, 300, 180, 560); c.font = "22px sans-serif"; c.fillText(oldId, 300, 240, 560); }) };
}

/** The file attached for a family member by one press of Upload. It names the paper and the person, and carries no number. */
export function readyPaper(title: string, name: string): { data: string; name: string } {
  return { name: `${title.toLowerCase().replace(/[^a-z]+/g, "-").replace(/(^-|-$)/g, "") || "document"}.pdf`, data: pdf([title.toUpperCase(), "", `Name: ${name || "Family member"}`, "Received at the ILAC centre."]) };
}
