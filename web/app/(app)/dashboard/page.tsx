import Link from "next/link";
import { getLocale, getTranslations } from "next-intl/server";
import { SCREEN_ICON } from "@/components/icons";
import { slugFor, type ScreenCode } from "@/lib/pages";
import { ROLES } from "@/lib/roles";
import { requireUser } from "@/lib/session";

export default async function Dashboard() {
  const user = await requireUser();
  const [page, roles, screens, locale] = await Promise.all([
    getTranslations("page"), getTranslations("roles"), getTranslations("screens"), getLocale(),
  ]);
  return (
    <>
      <div className="page-head">
        <h1>{locale === "te" ? user.nameTe : user.nameEn}</h1>
        <p className="muted">{roles(`${user.role}.name`)} · {roles(`${user.role}.duty`)}</p>
      </div>
      <h2>{page("yourPages")}</h2>
      <ul className="tiles">
        {ROLES[user.role].map((code) => {
          const Icon = SCREEN_ICON[code];
          return <li key={code}><Link href={`/${slugFor(code)}`}><Icon aria-hidden="true" /><span>{screens(code as ScreenCode)}</span></Link></li>;
        })}
      </ul>
    </>
  );
}
