import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { codeForSlug, type ScreenCode } from "@/lib/pages";
import { canOpen } from "@/lib/roles";
import { requireUser } from "@/lib/session";
import { SCREENS } from "@/screens";

type Props = { params: Promise<{ page: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> };

export async function generateMetadata({ params }: Pick<Props, "params">): Promise<Metadata> {
  const code = codeForSlug((await params).page);
  return code ? { title: (await getTranslations("screens"))(code as ScreenCode) } : {};
}

export default async function Screen({ params, searchParams }: Props) {
  const code = codeForSlug((await params).page);
  if (!code) notFound();
  const user = await requireUser();
  const [page, screens] = await Promise.all([getTranslations("page"), getTranslations("screens")]);
  if (!canOpen(user.role, code)) {
    return (
      <div className="panel">
        <h1>{page("deniedTitle")}</h1>
        <p>{page("deniedBody")}</p>
        <Link href="/dashboard">{page("back")}</Link>
      </div>
    );
  }
  const View = SCREENS[code];
  // Repeated query values are ignored; screens only read single ones.
  const query = Object.fromEntries(Object.entries(await searchParams).filter((e): e is [string, string] => typeof e[1] === "string"));
  return (
    <>
      <div className="page-head"><h1>{screens(code as ScreenCode)}</h1></div>
      {View ? <View user={user} query={query} /> : <div className="panel"><p>{page("preparing")}</p></div>}
    </>
  );
}
