import type { Metadata } from "next";
import Image from "next/image";
import { getLocale, getTranslations } from "next-intl/server";
import { ROLE_ICON } from "@/components/icons";
import { UtilityBar } from "@/components/UtilityBar";
import { ACCOUNTS, emailFor } from "@/lib/accounts";
import { configured } from "@/lib/supabase";
import en from "@/messages/en.json";
import te from "@/messages/te.json";
import { SignInPanel } from "./SignInPanel";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations("signin"))("title") };
}

export default async function SignIn({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const [t, brand, roles, locale, query] = await Promise.all([
    getTranslations("signin"), getTranslations("brand"), getTranslations("roles"), getLocale(), searchParams,
  ]);
  const ready = configured() && !!process.env.QUICK_SIGNIN_PASSWORD;
  const other = locale === "te" ? en : te;
  const accounts = ACCOUNTS.map((a) => {
    const Icon = ROLE_ICON[a.role];
    return {
      role: a.id, label: roles(`${a.id}.name` as never), duty: roles(`${a.id}.duty` as never), person: locale === "te" ? a.te : a.en,
      email: emailFor(a.id), mobile: a.mobile, icon: <Icon aria-hidden="true" />,
    };
  });
  const keys = ["choose", "username", "password", "busy", "back", "manual", "codeTitle", "codeHint", "code", "verify", "verifying", "failed", "mobile", "sendCode", "codeHintMobile"] as const;
  const labels = { ...(Object.fromEntries(keys.map((k) => [k, t(k)])) as Record<(typeof keys)[number], string>), submit: t("title") };
  return (
    <div className="signin">
      <UtilityBar />
      <div className="signin-split">
        <section className="signin-art" aria-label={brand("board")}>
          <Image src="/brand/signin-welcome.jpg" alt={brand("photo")} fill priority sizes="(max-width: 860px) 100vw, 42vw" />
          <div>
            <p className="signin-board">
              <strong lang="en">{en.brand.board}</strong>
              <span lang="te">{te.brand.board}</span>
            </p>
            <h2>{brand("platform")}</h2>
            <p className="signin-other" lang={locale === "te" ? "en" : "te"}>{other.brand.platform}</p>
            <p className="signin-version">{brand("version")}</p>
          </div>
        </section>
        <main id="main" className="signin-main">
          <div>
            <p><a href="/" className="signin-home">← {t("home")}</a></p>
            <h1>{t("title")}</h1>
            {!ready && <p className="notice" role="status">{t("unavailable")}</p>}
            {ready && query.error && <p className="notice notice-error" role="alert">{t("failed")}</p>}
            <SignInPanel accounts={accounts} off={!ready} labels={labels} />
            <p className="signin-note">{t("note")}</p>
          </div>
        </main>
      </div>
    </div>
  );
}
