import { LogOut } from "lucide-react";
import Image from "next/image";
import { getLocale, getMessages, getTranslations } from "next-intl/server";
import { signOut } from "../actions";
import { RoleSwitcher } from "@/components/RoleSwitcher";
import { UtilityBar } from "@/components/UtilityBar";
import { ACCOUNTS } from "@/lib/accounts";
import { SCREEN_ICON } from "@/components/icons";
import { Messages, type FormMessages } from "@/components/Messages";
import { Nav } from "@/components/Nav";
import { slugFor, type ScreenCode } from "@/lib/pages";
import { screensFor } from "@/lib/roles";
import { requireUser } from "@/lib/session";
import { supabase } from "@/lib/supabase";
import { SCREENS } from "@/screens";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  const [shell, brand, screens, roles, locale] = await Promise.all([
    getTranslations("shell"), getTranslations("brand"), getTranslations("screens"), getTranslations("roles"), getLocale(),
  ]);
  const te = locale === "te";
  // Which account is signed in, for the switcher (an Administrator may have changed its role).
  const claims = (await (await supabase()).auth.getClaims()).data?.claims;
  const account = String(claims?.email ?? "").split("@")[0] || user.role;
  const forms = (await getMessages()) as unknown as { ui: { saved: string }; errors: FormMessages["errors"]; fields: FormMessages["fields"] };
  // Pages still to be built stay out of the menu; the dashboard has its own route.
  const items = screensFor(user.role).filter((code) => code === "S02" || code in SCREENS).map((code) => {
    const Icon = SCREEN_ICON[code];
    return { href: `/${slugFor(code)}`, label: screens(code as ScreenCode), icon: <Icon aria-hidden="true" /> };
  });
  return (
    <div className="shell">
      <Nav items={items} label={shell("mainNav")} menu={shell("menu")}>
        <div className="side-brand">
          <Image src="/brand/apbocwwb-logo.png" alt={brand("logo")} width={44} height={44} />
          <div><strong>APBOCWWB</strong><span>{brand("version")}</span></div>
        </div>
      </Nav>
      <div className="shell-main">
        <UtilityBar />
        <header className="top">
          <Image src="/brand/ap-govt-emblem.png" alt={brand("emblem")} width={44} height={44} />
          <div className="top-title">
            <strong>{brand("platform")}</strong>
            <span>{user.role === "admin" ? shell("allDistricts") : user.centre ? (te ? user.centre.nameTe : user.centre.nameEn) : ""}</span>
          </div>
          <div className="top-who">
            <strong>{te ? user.nameTe : user.nameEn}</strong>
            <span>{roles(`${user.role}.name`)}</span>
          </div>
          {process.env.QUICK_SIGNIN_PASSWORD && (
            <RoleSwitcher current={account} label={shell("switchRole")} busy={shell("switching")}
              options={ACCOUNTS.map((a) => ({ role: a.id, text: `${roles(`${a.id}.name` as never)} - ${te ? a.te : a.en}` }))} />
          )}
          <form action={signOut}><button type="submit" className="btn-quiet"><LogOut aria-hidden="true" />{shell("signOut")}</button></form>
        </header>
        <main id="main" tabIndex={-1} className="content">
          <Messages value={{ saved: forms.ui.saved, errors: forms.errors, fields: forms.fields }}>{children}</Messages>
        </main>
        <footer className="foot">{shell("owned")}</footer>
      </div>
    </div>
  );
}
