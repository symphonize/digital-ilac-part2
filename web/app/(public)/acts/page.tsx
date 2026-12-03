import type { Metadata } from "next";
import { PageBanner } from "@/components/public/PageBanner";
import { getTranslations } from "next-intl/server";
import { DocumentLibrary } from "@/components/public/DocumentLibrary";
import { ActsSection } from "@/components/public/LabourInfo";
import { DOCS_SOURCE, downloadUrl, extOf, LABOUR_DOCS, openUrl, type DocGroup } from "@/lib/public/labour-documents";

const GROUPS: DocGroup[] = ["notices", "codes", "policy", "forms", "committees", "rti", "wages"];

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations("public"))("nav.acts") };
}

export default async function Acts() {
  const t = await getTranslations("public");
  const a = (k: string) => t(`acts.${k}` as never);
  return (
    <>
    <PageBanner title={t("nav.acts")} lede={a("lede")} />
    <div className="container page">
      <div className="stack-lg">
        <ActsSection />
        <section className="stack" id="docs">
          <h2 className="section-title">{a("docsTitle")}</h2>
          <p>{a("docsLede")}</p>
          <DocumentLibrary
            items={LABOUR_DOCS.map((d) => ({ title: d.title, open: openUrl(d.file), download: downloadUrl(d.file), ext: extOf(d.file), group: d.group, fresh: d.fresh }))}
            groups={GROUPS.map((g) => ({ key: g, label: a(`group.${g}`), note: a(`note.${g}`) }))}
            labels={{ all: t("labour.filterAll"), search: a("search"), hint: a("hint"), none: a("none"), shown: t.raw("acts.shown") as string, open: a("open"), download: a("download"), fresh: a("fresh"), showAll: t.raw("acts.showAll") as string, showFewer: a("showFewer") }}
          />
          <p className="small muted">{t("labour.sourceLine")} <a href={DOCS_SOURCE} rel="noopener noreferrer" target="_blank">{t("labour.sourceLink")}</a></p>
        </section>
      </div>
    </div>
    </>
  );
}
