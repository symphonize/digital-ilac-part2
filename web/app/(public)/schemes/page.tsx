import { HeartHandshake } from "lucide-react";
import type { Metadata } from "next";
import { PageBanner } from "@/components/public/PageBanner";
import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { SCHEME_KEYS } from "@/lib/schemes";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations("public"))("nav.schemes") };
}

export default async function PublicSchemes() {
  const [t, ui] = await Promise.all([getTranslations("public"), getTranslations("ui")]);
  const s = (k: string) => ui(k as never);
  return (
    <>
    <PageBanner title={t("nav.schemes")} lede={t("schemes.lede")} />
    <div className="container page">
      <ul className="schemes-public">
        {SCHEME_KEYS.map((key) => (
          <li key={key} className="panel">
            <HeartHandshake aria-hidden="true" className="scheme-icon" />
            <h2 className="h3">{s(`scheme_${key}_name`)}</h2>
            <p>{s(`scheme_${key}_benefit`)}</p>
            <p className="muted mb-0">{s("whoCanGet")}: {s(`scheme_${key}_who`)}</p>
          </li>
        ))}
      </ul>
      <p className="muted">{t("schemes.note")}</p>
      <div className="row"><Link className="btn btn-primary" href="/signin">{t("nav.signIn")}</Link><Link className="btn" href="/contact">{t("nav.contact")}</Link></div>
    </div>
    </>
  );
}
