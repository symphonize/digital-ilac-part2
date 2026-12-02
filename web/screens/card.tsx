// The worker's QR code and labour e-card, used on the profile page and the printable pages.
import Image from "next/image";
import QRCode from "qrcode";
import { getTranslations } from "next-intl/server";
import en from "@/messages/en.json";
import te from "@/messages/te.json";
import type { Record360 } from "./types";
import { bocwState } from "@/lib/bocw";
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

export async function ECardBack({ record }: { record: Record360 }) {
  const [{ f, t }, brand] = await Promise.all([words(), getTranslations("brand")]);
  const p = record.person;
  return (
    <article className="ecard ecard-back" aria-label={`${brand("ecard")}: ${t("cardBack")}`}>
      <p className="ecard-title">{t("cardUseTitle")}</p>
      <div className="ecard-notes">
        <ul>{["cardUse1", "cardUse2", "cardUse3", "cardUse4"].map((key) => <li key={key}>{t(key)}</li>)}</ul>
        <dl>
          <div><dt>{f("ref")}</dt><dd>{p.ref}</dd></div>
          {p.bocw_number && <div><dt>{f("bocw_number")}</dt><dd>{p.bocw_number}</dd></div>}
          <div><dt>{f("centre")}</dt><dd>{record.centre?.name_en ?? "—"}</dd></div>
        </dl>
      </div>
      <footer>
        <p><strong>{t("cardReturn")}</strong></p>
        <p lang="en">{en.brand.board}</p>
        <p>{t("boardAddress")}</p>
      </footer>
    </article>
  );
}

/** The registration acknowledgement a worker prints: Board header, details, documents and consent, with the QR code. */
export async function Acknowledgement({ record }: { record: Record360 }) {
  const [{ f, v, t, date, time, name }, brand] = await Promise.all([words(), getTranslations("brand")]);
  const p = record.person;
  const state = bocwState(p);
  const rows: [string, React.ReactNode][] = [
    [f("ref"), <span key="r" className="mono">{p.ref}</span>], [f("name_en"), p.name_en], [f("mobile"), p.mobile && `XXXXXX${p.mobile.slice(-4)}`],
    [f("centre"), record.centre ? name(record.centre) : "—"], [f("created_at"), date(p.created_at)], [f("status"), v(p.status)],
    [f("bocw_status"), `${v(`bocw_${state}`)}${p.bocw_number ? ` · ${p.bocw_number}` : ""}${p.bocw_valid_until ? ` · ${t("validUntil", { date: date(p.bocw_valid_until) })}` : ""}`],
  ];
  return (
    <article className="ack" aria-label={t("ackTitle")}>
      <header>
        <Image src="/brand/apbocwwb-logo.png" alt={brand("logo")} width={52} height={52} />
        <p><strong lang="en">{en.brand.board}</strong><span lang="te">{te.brand.board}</span></p>
        <Image src="/brand/ap-govt-emblem.png" alt={brand("emblem")} width={48} height={48} />
      </header>
      <p className="ecard-title">{t("ackTitle")}</p>
      <div className="ack-body">
        <p>{t("ackText")}</p>
        <div className="ack-grid">
          <dl>{rows.filter(([, value]) => value).map(([key, value]) => <div key={key}><dt>{key}</dt><dd>{value}</dd></div>)}</dl>
          <Qr value={p.ref} label={brand("qr")} />
        </div>
        <h2>{t("documentsReceivedTitle")}</h2>
        <ul className="ack-list">{record.documents.length === 0 && <li><span>—</span></li>}{record.documents.map((d) => <li key={d.kind}><span>{v(`doc_${d.kind}`)}</span><span>{v(d.status)}</span></li>)}</ul>
        <h2>{t("consent")}</h2>
        <ul className="ack-list">{record.consents.length === 0 && <li><span>—</span></li>}{record.consents.map((c) => <li key={c.purpose}><span>{v(`consent_${c.purpose}`)}</span><span>{t(c.given ? "given" : "notGiven")} · {time(c.at)}</span></li>)}</ul>
        <div className="ack-sign"><span>{t("ackOfficer")}</span><span>{t("ackSeal")}</span></div>
      </div>
      <footer>
        <p>{t("ackKeep")}</p>
        <p>{t("boardAddress")}</p>
        <p>{t("ackIssued", { time: time(new Date().toISOString()) })}</p>
      </footer>
    </article>
  );
}
