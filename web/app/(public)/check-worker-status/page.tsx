import type { Metadata } from "next";
import { PageBanner } from "@/components/public/PageBanner";
import { getLocale, getMessages, getTranslations } from "next-intl/server";
import { StatusForm } from "./StatusForm";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations("public"))("status.title") };
}

export default async function CheckWorkerStatus() {
  const [messages, locale] = await Promise.all([getMessages(), getLocale()]);
  const labels = (messages as unknown as { public: { status: Record<string, string> } }).public.status;
  return (
    <>
    <PageBanner title={labels.title} lede={labels.lede} />
    <div className="container page narrow">
      <StatusForm labels={labels} locale={locale} />
    </div>
    </>
  );
}
