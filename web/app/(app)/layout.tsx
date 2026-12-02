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
import { read } from "@/lib/api";
import { NotificationBell, type Notice } from "@/components/NotificationBell";
import { SCREENS } from "@/screens";
import { words } from "@/screens/ui";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  const [shell, brand, screens, roles, locale] = await Promise.all([
    getTranslations("shell"), getTranslations("brand"), getTranslations("screens"), getTranslations("roles"), getLocale(),
  ]);
  const te = locale === "te";
  const notices = user.role === "worker" ? await workerNotices() : null;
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
          {notices && <NotificationBell items={notices.items} labels={notices.labels} />}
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

const LINK: Record<string, string> = { offer: "S41", joining: "S41", mela: "S41", referral: "S40", appointment: "S42", record: "S39" };

/** The worker's notices as words in the current language, each with the page it is about. */
async function workerNotices() {
  const [list, { t, date, time }] = await Promise.all([
    read<{ id: number; kind: string; data: Record<string, string | number | null>; at: string; unread: boolean }[]>("list_notifications").catch(() => []),
    words(),
  ]);
  const items: Notice[] = list.map((n) => {
    const d = n.data;
    const values = { job_role: String(d.job_role ?? ""), employer: String(d.employer ?? ""), date: d.date ? date(String(d.date)) : "", scheme: String(d.scheme ?? ""), ref: String(d.ref ?? ""),
      time: d.starts_at ? time(String(d.starts_at)) : "", venue: String(d.venue ?? ""), event: String(d.event ?? ""), token: String(d.token ?? "") };
    return { id: n.id, text: t(`note_${n.kind}`, values), href: `/${slugFor(LINK[n.kind.split("_")[0]] ?? "S02")}`, at: time(n.at), unread: n.unread };
  });
  return { items, labels: { title: t("notifications"), empty: t("noNotifications"), markRead: t("markAllRead"), unread: t("unreadLabel") } };
}
