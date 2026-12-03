import { ArrowRight, Bell, Building2, CheckCircle2, ExternalLink, FileText, HardHat, HeartHandshake, IdCard, MapPin, Scale, Search, ShieldAlert, UserCheck, Users, type LucideIcon } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { getLocale, getTranslations } from "next-intl/server";
import { DriftWall } from "@/components/public/DriftWall";
import { HeroCarousel } from "@/components/public/HeroCarousel";
import styles from "@/components/public/home.module.css";
import { CentreFinder } from "@/components/public/HomeInteractive";
import { HomeVideos } from "@/components/public/HomeVideos";
import en from "@/messages/en.json";
import te from "@/messages/te.json";
import { CENTRES } from "@/lib/accounts";
import { LABOUR_DOCS, openUrl } from "@/lib/public/labour-documents";
import { GALLERY, GALLERY_DATE, HOME_BANNERS, HOME_PORTALS, HOME_VIDEOS } from "@/lib/public/labour-info";
import { centreAddress } from "@/lib/public/places";
import { SCHEME_KEYS } from "@/lib/schemes";

const HERO_SLIDES = ["/hero/hero-1.jpg", "/hero/hero-2.jpg", "/hero/hero-3.jpg", "/hero/hero-4.jpg"];
const ICONS: Record<string, LucideIcon> = { Search, UserCheck, HardHat, Users, IdCard, Scale, ShieldAlert, Building2 };

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations("public"))("home.title") };
}

export default async function Home() {
  const [t, ui, locale] = await Promise.all([getTranslations("public"), getTranslations("ui"), getLocale()]);
  const h = (key: string) => t(`home.${key}` as never);
  const services: [href: string, key: string, icon: LucideIcon][] = [["/check-worker-status", "status", Search], ["/schemes", "schemes", HeartHandshake], ["#centres", "centre", MapPin], ["/acts", "acts", FileText]];
  const lang = locale === "te" ? "te" : "en";
  const other = lang === "te" ? en : te;
  const galleryDate = new Intl.DateTimeFormat(lang === "te" ? "te-IN" : "en-IN", { dateStyle: "medium" }).format(new Date(GALLERY_DATE));
  const districts = CENTRES.map((c) => ({ code: c.code, name: c.district, centres: [{ name: lang === "te" ? c.name_te : c.name_en, address: centreAddress(c.code, lang), phone: null }] }));
  const head = (id: string, title: string, lede: string) => <div className={styles.sectionHead}><h2 id={id}>{title}</h2><p>{lede}</p></div>;
  return (
    <div className={styles.page}>
      <section className={styles.hero} aria-labelledby="hero-h">
        <HeroCarousel images={HERO_SLIDES} dotLabel={t("home.heroDots")}>
          <div className={styles.heroInner}>
            <p className={styles.board}>{t("home.boardShort")}</p>
            <h1 id="hero-h" className={styles.heroTitle}>{t("home.title")}</h1>
            <strong className={styles.heroHighlight} lang={lang === "te" ? "en" : "te"}>{other.public.home.title}</strong>
            <p className={styles.heroLede}>{t("home.lede")}</p>
          </div>
        </HeroCarousel>
      </section>

      <section className={styles.news} aria-label={t("home.noticesTitle")}>
        <div className={styles.newsLabel}><Bell aria-hidden="true" /> {t("home.newsLabel")}</div>
        <div className={styles.newsViewport}>
          <ul className={styles.newsTrack}>
            {[0, 1].map((copy) => LABOUR_DOCS.filter((d) => d.group === "notices").slice(0, 6).map((d) => (
              <li key={`${copy}-${d.file}`} aria-hidden={copy === 1 ? true : undefined}>
                <a href={openUrl(d.file)} target="_blank" rel="noopener noreferrer" tabIndex={copy === 1 ? -1 : undefined}>
                  <span>{d.title}</span>{d.fresh && <span className={styles.newTag}>{t("acts.fresh")}</span>}
                </a>
              </li>
            )))}
          </ul>
        </div>
        <Link className={styles.newsAll} href="/acts#docs">{t("home.noticesAll")}</Link>
      </section>

      <nav className="container quick" aria-label={h("servicesTitle")}>
        <ul>
          {services.map(([href, key, Icon]) => (
            <li key={key}>
              <Link href={href}>
                <span className="quick-icon"><Icon aria-hidden="true" /></span>
                <span><strong>{h(`${key}T`)}</strong><span>{h(`${key}D`)}</span></span>
                <ArrowRight aria-hidden="true" className="quick-go" />
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <section className={styles.section} aria-labelledby="steps-h">
        <div className="container">
          {head("steps-h", h("stepsTitle"), h("stepsLede"))}
          <ol className="how">
            {[1, 2, 3, 4].map((n) => <li key={n}><span className="how-n" aria-hidden="true">{n}</span><strong>{h(`step${n}T`)}</strong><p>{h(`step${n}D`)}</p></li>)}
          </ol>
          <div className="bring">
            <h3>{h("bringTitle")}</h3>
            <ul>{[1, 2, 3, 4, 5].map((n) => <li key={n}><CheckCircle2 aria-hidden="true" />{h(`bring${n}`)}</li>)}</ul>
          </div>
        </div>
      </section>

      <section className={styles.section} aria-labelledby="schemes-h">
        <div className="container">
          {head("schemes-h", h("schemesT"), h("schemesD"))}
          <ul className="scheme-cards">
            {SCHEME_KEYS.slice(0, 6).map((key) => <li key={key}><HeartHandshake aria-hidden="true" /><strong>{ui(`scheme_${key}_name` as never)}</strong><p>{ui(`scheme_${key}_benefit` as never)}</p></li>)}
          </ul>
          <p className="more"><Link className="btn btn-primary" href="/schemes">{h("allSchemes")} <ArrowRight aria-hidden="true" /></Link></p>
        </div>
      </section>

      <section className={styles.section} aria-label={t("home.bannersLabel")}>
        <div className="container">
          <ul className={styles.banners}>
            {HOME_BANNERS.map((b) => (
              <li key={b.img}>
                <img src={b.img} alt="" loading="lazy" width={800} height={600} />
                <div><strong>{b.title[lang]}</strong><span>{b.line[lang]}</span></div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className={styles.section} aria-labelledby="portal-h">
        <div className="container">
          {head("portal-h", t("home.portalsTitle"), t("home.portalsLede"))}
          <ul className={styles.portals}>
            {HOME_PORTALS.map((p) => {
              const Icon = ICONS[p.icon] ?? ExternalLink;
              const inside = <><Icon aria-hidden="true" /><strong>{p.title[lang]}{p.external && <> <ExternalLink aria-label={t("home.opensElsewhere")} /></>}</strong><span>{p.line[lang]}</span></>;
              return <li key={p.href}>{p.external ? <a href={p.href} target="_blank" rel="noopener noreferrer">{inside}</a> : <Link href={p.href}>{inside}</Link>}</li>;
            })}
          </ul>
        </div>
      </section>

      <section className={styles.section} id="centres" aria-labelledby="centre-h">
        <div className="container">{head("centre-h", t("home.centreFinder"), t("home.centreFinderLede"))}<CentreFinder districts={districts} label={t("home.centreFinderLede")} /></div>
      </section>

      <section className={styles.section} aria-labelledby="gallery-h">
        <div className="container">
          {head("gallery-h", t("labour.galleryTitle"), t("labour.galleryLede", { date: galleryDate }))}
          <DriftWall images={GALLERY.map((g) => ({ src: g.src, alt: t("labour.photoAlt", { n: g.n, total: GALLERY.length }) }))} label={t("labour.galleryTitle")} />
        </div>
      </section>

      <section className={styles.section} aria-labelledby="video-h">
        <div className="container">
          {head("video-h", t("home.videosTitle"), t("home.videosLede"))}
          <HomeVideos videos={HOME_VIDEOS.map((v) => ({ id: v.id, src: v.src, poster: v.poster, title: v.title[lang], note: v.note[lang] }))} playLabel={t("home.videoPlay")} failLabel={t("home.videoFail")} />
        </div>
      </section>
      <div className={styles.bottomSpace} />
    </div>
  );
}
