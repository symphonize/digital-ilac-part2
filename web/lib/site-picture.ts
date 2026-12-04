// Pictures of construction sites, and the stamped location image made from one or from a photograph taken at the site.
/** Construction site photographs held with the application (credits in public/sites), for when no photograph is taken at the site. */
export const BUILDINGS = [
  { src: "/sites/site-1.jpg", credit: "Photo: iMahesh, CC BY-SA 4.0, Wikimedia Commons" },
  { src: "/sites/site-2.jpg", credit: "Photo: IM3847, CC BY-SA 4.0, Wikimedia Commons" },
  { src: "/sites/site-3.jpg", credit: "Photo: iMahesh, CC BY-SA 4.0, Wikimedia Commons" },
  { src: "/sites/site-4.jpg", credit: "Photo: iMahesh, CC BY-SA 4.0, Wikimedia Commons" },
  { src: "/sites/site-5.jpg", credit: "Photo: iMahesh, CC BY-SA 4.0, Wikimedia Commons" },
];
export const buildingFor = (text: string) => BUILDINGS[[...text].reduce((n, c) => n + c.charCodeAt(0), 0) % BUILDINGS.length];

const loadImage = (src: string) => new Promise<HTMLImageElement>((done, fail) => { const img = new Image(); img.onload = () => done(img); img.onerror = fail; img.src = src; });

/** The building picture with the worksite, the time and the coordinates stamped on it. */
export async function drawLocation(site: { name: string; employer: string; address: string }, source: string, caption: string, lat: string, lng: string, when: Date) {
  const canvas = document.createElement("canvas");
  canvas.width = 640; canvas.height = 400;
  const c = canvas.getContext("2d")!;
  const img = await loadImage(source);
  const scale = Math.max(640 / img.width, 400 / img.height);
  c.drawImage(img, (640 - img.width * scale) / 2, (400 - img.height * scale) / 2, img.width * scale, img.height * scale);
  c.fillStyle = "rgba(10,31,58,.82)"; c.fillRect(0, 270, 640, 130);
  c.fillStyle = "#fff"; c.font = "bold 22px sans-serif"; c.fillText(site.name.slice(0, 44), 18, 300);
  c.font = "15px sans-serif";
  c.fillText(site.employer.slice(0, 64), 18, 324);
  c.fillText(site.address.slice(0, 74), 18, 346);
  c.fillText(`${lat ? `${lat}, ${lng}` : "—"} · ${when.toLocaleString()}`, 18, 368);
  c.font = "13px sans-serif"; c.fillStyle = "#f3c33b"; c.fillText(caption, 18, 390);
  return canvas.toDataURL("image/jpeg", 0.7);
}
