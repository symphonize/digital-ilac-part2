// The pages anyone may read before signing in.
import { cookies } from "next/headers";
import Image from "next/image";
import { getLocale, getTranslations } from "next-intl/server";
import { PublicNav } from "@/components/public/PublicNav";
import { WelcomeBanner } from "@/components/public/WelcomeBanner";
import { UtilityBar } from "@/components/UtilityBar";
import { DEFAULT_LEADERS, type Leader } from "@/lib/public/leaders";
import { BOARD_CONTACT } from "@/lib/public/places";
import "./public.css";

export default async function PublicLayout({ children }: { children: React.ReactNode }) {
  const [t, locale] = await Promise.all([getTranslations("public"), getLocale()]);
  const te = locale === "te";
  const welcomed = (await cookies()).get("welcome")?.value === "seen";
  const figure = (l: Leader) => (
    <figure key={l.key} title={te ? l.titleTe : l.titleEn}>
      <img src={l.photo} alt="" width={44} height={44} />
      <figcaption>{te ? l.nameTe : l.nameEn}</figcaption>
    </figure>
  );
  const items: [string, string][] = [
    ["/", t("nav.home")], ["/about", t("nav.about")], ["/schemes", t("nav.schemes")], ["/acts", t("nav.acts")],
    ["/check-worker-status", t("nav.status")], ["/contact", t("nav.contact")],
    ["/signin", t("nav.signIn")],
  ];
  return (
    <div className="public">
      {!welcomed && <WelcomeBanner src="/banner/ap-thanks-india.jpg" alt={t("welcome.alt")} close={t("welcome.close")} />}
      <UtilityBar />
      <header>
        <div className="masthead">
          <div className="container masthead-row">
            <div className="masthead-leaders">{figure(DEFAULT_LEADERS[0])}</div>
            <Image src="/brand/ap-govt-emblem.png" alt={t("brand.emblemAlt")} width={56} height={56} className="masthead-mark" />
            <a href="/" className="masthead-name">
              <span className="masthead-te" lang="te">{t("brand.nameTe")}</span>
              <span className="masthead-en" lang="en">{t("brand.nameEn")}</span>
              <span className="masthead-dept">{t("brand.department")}</span>
            </a>
            <div className="masthead-leaders" role="group" aria-label={t("brand.leaders")}>{DEFAULT_LEADERS.slice(1).map(figure)}</div>
            <Image src="/brand/apbocwwb-logo.png" alt={t("brand.logoAlt")} width={56} height={56} className="masthead-mark" />
          </div>
        </div>
        <PublicNav items={items} label={t("nav.menu")} />
      </header>
      <main id="main" tabIndex={-1}>{children}</main>
      <footer className="public-foot">
        <div className="container public-foot-grid">
          <div><strong>{t("brand.nameEn")}</strong><p lang="te">{t("brand.nameTe")}</p><p>{t("brand.department")}</p></div>
          <nav aria-label={t("footer.explore")}><strong>{t("footer.explore")}</strong><ul>{items.map(([href, text]) => <li key={href}><a href={href}>{text}</a></li>)}</ul></nav>
          <div><strong>{t("footer.reach")}</strong><p>{BOARD_CONTACT.address[te ? "te" : "en"]}</p><p><a href={`tel:${BOARD_CONTACT.phone.replace(/\D/g, "")}`}>{BOARD_CONTACT.phone}</a><br /><a href={`mailto:${BOARD_CONTACT.email}`}>{BOARD_CONTACT.email}</a></p></div>
        </div>
        <p className="public-owned">{t("footer.owned")}</p>
      </footer>
    </div>
  );
}
