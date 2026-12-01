// The worker's QR code and labour e-card, used on the profile page and the printable pages.
import Image from "next/image";
import QRCode from "qrcode";
import { getTranslations } from "next-intl/server";
import en from "@/messages/en.json";
import te from "@/messages/te.json";
import type { Record360 } from "./types";
import { words } from "./ui";

/** The code carries only the reference number, so a scan reveals no personal details. */
export const qrSvg = (ref: string) => QRCode.toString(`ILAC:${ref}`, { type: "svg", margin: 1, errorCorrectionLevel: "M" });

export async function Qr({ value, label }: { value: string; label: string }) {
  return <div className="qr" role="img" aria-label={`${label} ${value}`} dangerouslySetInnerHTML={{ __html: await qrSvg(value) }} />;
}

export async function ECard({ record }: { record: Record360 }) {
  const [{ f, date }, brand] = await Promise.all([words(), getTranslations("brand")]);
  const p = record.person;
  const verified = p.status === "verified";
  const rows: [string, string][] = [
    [f("ref"), p.ref], [f("occupation"), p.occupation ?? "—"], [f("centre"), record.centre?.name_en ?? "—"], [f("created_at"), date(p.created_at)],
  ];
  return (
    <article className="ecard" aria-label={brand("ecard")}>
      <header>
        <Image src="/brand/apbocwwb-logo.png" alt={brand("logo")} width={44} height={44} />
        <p><strong lang="en">{en.brand.board}</strong><span lang="te">{te.brand.board}</span></p>
        <Image src="/brand/ap-govt-emblem.png" alt={brand("emblem")} width={40} height={40} />
      </header>
      <p className="ecard-title">{brand("ecard")}</p>
      <div className="ecard-body">
        <div className="ecard-photo" aria-hidden="true">{p.name_en.split(/\s+/).slice(-2).map((w) => w[0]).join("")}</div>
        <div className="ecard-who">
          <h3>{p.name_en}</h3>
          {p.name_te && <p lang="te">{p.name_te}</p>}
          <dl>{rows.map(([key, value]) => <div key={key}><dt>{key}</dt><dd>{value}</dd></div>)}</dl>
          <span className={verified ? "ecard-tag" : "ecard-tag provisional"}>{brand(verified ? "cardVerified" : "cardProvisional")}</span>
        </div>
        <Qr value={p.ref} label={brand("qr")} />
      </div>
    </article>
  );
}
