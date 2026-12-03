import type { Metadata } from "next";
import { PageBanner } from "@/components/public/PageBanner";
import Link from "next/link";
import { getLocale, getTranslations } from "next-intl/server";
import { LociExplorer } from "@/components/public/HomeInteractive";
import interactive from "@/components/public/interactive.module.css";
import { DepartmentRoles, Gallery, WhoIsWho } from "@/components/public/LabourInfo";
import { RegisterCheck } from "@/components/public/RegisterCheck";
import { DEFAULT_LEADERS } from "@/lib/public/leaders";
import { loci } from "@/lib/public/places";

const SOURCES: Record<string, string> = {
  cm: "https://deccanchronicle.com/southern-states/andhra-pradesh/labour-welfare-gets-new-boost-in-ap-1958876",
  minister: "https://www.deccanchronicle.com/southern-states/andhra-pradesh/ap-construction-workers-get-fresh-assurance-1979943",
};

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations("public"))("nav.about") };
}

export default async function About() {
  const [t, locale] = await Promise.all([getTranslations("public"), getLocale()]);
  const lang = locale === "te" ? "te" : "en";
  const a = (k: string) => t(`about.${k}` as never);
  const name = (l: (typeof DEFAULT_LEADERS)[number]) => (lang === "te" ? l.nameTe : l.nameEn);
  const title = (l: (typeof DEFAULT_LEADERS)[number]) => (lang === "te" ? l.titleTe : l.titleEn);
  return (
    <>
    <PageBanner title={t("nav.about")} lede={a("lede")} />
    <div className="container page">
      <div className="stack-lg">
        <section className="about-grid">
          <div className="stack"><h2 className="section-title">{a("whatTitle")}</h2><p>{a("whatP1")}</p><p>{a("whatP2")}</p><p>{a("whatP3")}</p></div>
          <aside className="stack" aria-label={a("factsTitle")}>
            <h2 className="h3">{a("factsTitle")}</h2>
            <dl className={interactive.glance}>{[1, 2, 3, 4].map((n) => <div key={n}><dt>{a(`fact${n}k`)}</dt><dd>{a(`fact${n}v`)}</dd></div>)}</dl>
          </aside>
        </section>
        <section className="stack"><h2 className="section-title">{a("ilacTitle")}</h2><p>{a("ilacP1")}</p><p>{a("ilacP2")}</p><LociExplorer loci={loci(lang)} /></section>
        <RegisterCheck labels={{ title: a("checkTitle"), lede: a("checkLede"), age: a("checkAge"), days: a("checkDays"), ok: a("checkOk"), ageNo: a("checkAgeNo"), daysNo: a("checkDaysNo"), note: a("checkNote"), action: a("checkAction"), idle: a("checkIdle") }} />
        <section className="stack">
          <h2 className="section-title">{a("voicesTitle")}</h2>
          <p className="muted">{a("voicesNote")}</p>
          <div className="voices">
            {DEFAULT_LEADERS.filter((l) => SOURCES[l.key]).map((l) => (
              <figure key={l.key} className="voice">
                <img src={l.photo} alt="" width={96} height={96} className="voice-photo" />
                <blockquote>{a(`${l.key}Words`)}</blockquote>
                <figcaption><strong>{name(l)}</strong><span>{title(l)}</span><a href={SOURCES[l.key]} rel="noopener noreferrer" target="_blank">{a("reportedBy")}</a></figcaption>
              </figure>
            ))}
          </div>
        </section>
        <section className="stack">
          <h2 className="section-title">{a("boardTitle")}</h2>
          <div className="voices">
            {DEFAULT_LEADERS.filter((l) => !SOURCES[l.key]).map((l) => (
              <figure key={l.key} className="voice voice-plain">
                <img src={l.photo} alt="" width={72} height={72} className="voice-photo small" />
                <figcaption><strong>{name(l)}</strong><span>{title(l)}</span></figcaption>
              </figure>
            ))}
          </div>
        </section>
        <DepartmentRoles />
        <WhoIsWho />
        <Gallery limit={6} />
        <section className="panel">
          <h2 className="h3">{a("nextTitle")}</h2>
          <p>{a("nextBody")}</p>
          <div className="row">
            <Link className="btn btn-primary" href="/schemes">{t("nav.schemes")}</Link>
            <Link className="btn" href="/acts">{t("nav.acts")}</Link>
            <Link className="btn" href="/check-worker-status">{t("nav.status")}</Link>
            <Link className="btn" href="/contact">{t("nav.contact")}</Link>
          </div>
        </section>
        <p className="small muted">{a("sourcesNote")}</p>
      </div>
    </div>
    </>
  );
}
