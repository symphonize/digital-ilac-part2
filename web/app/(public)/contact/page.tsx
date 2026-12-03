import type { Metadata } from "next";
import { PageBanner } from "@/components/public/PageBanner";
import Link from "next/link";
import { getLocale, getTranslations } from "next-intl/server";
import { CENTRES } from "@/lib/accounts";
import { BOARD_CONTACT as c, centreAddress } from "@/lib/public/places";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations("public"))("nav.contact") };
}

export default async function Contact() {
  const [t, locale] = await Promise.all([getTranslations("public"), getLocale()]);
  const lang = locale === "te" ? "te" : "en";
  const k = (key: string) => t(`contact.${key}` as never);
  return (
    <>
    <PageBanner title={t("nav.contact")} lede={k("lede")} />
    <div className="container page">
      <div className="stack-lg">
        <div className="grid-2">
          <section className="panel">
            <h2 className="h3">{k("boardOffice")}</h2>
            <dl className="facts-list">
              <div><dt>{k("address")}</dt><dd>{c.address[lang]}</dd></div>
              <div><dt>{k("phone")}</dt><dd><a href={`tel:${c.phone.replace(/[^\d+]/g, "")}`}>{c.phone}</a></dd></div>
              <div><dt>{k("email")}</dt><dd><a href={`mailto:${c.email}`}>{c.email}</a></dd></div>
              <div><dt>{k("website")}</dt><dd><a href={c.website} rel="noopener noreferrer" target="_blank">{c.website.replace(/^https?:\/\//, "")}</a></dd></div>
              <div><dt>{k("hours")}</dt><dd>{c.hours[lang]}</dd></div>
            </dl>
          </section>
          <section className="panel">
            <h2 className="h3">{k("grievanceTitle")}</h2>
            <p>{k("grievanceBody")}</p>
            <div className="row"><Link className="btn btn-primary" href="/signin">{k("raiseGrievance")}</Link><Link className="btn" href="/check-worker-status">{t("nav.status")}</Link></div>
          </section>
        </div>
        <section className="stack">
          <h2 className="section-title">{k("centres")}</h2>
          <div className="table-wrap">
            <table className="data">
              <thead><tr><th scope="col">{k("centres")}</th><th scope="col">{k("address")}</th></tr></thead>
              <tbody>{CENTRES.map((x) => <tr key={x.code}><th scope="row">{lang === "te" ? x.name_te : x.name_en}</th><td>{centreAddress(x.code, lang)}</td></tr>)}</tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
    </>
  );
}
