// Information published by the Labour Department, shown on the About and Acts pages.
import { getLocale, getTranslations } from "next-intl/server";
import { ACT_ABOUT } from "@/lib/public/act-about";
import { ACT_PDF, openUrl } from "@/lib/public/labour-documents";
import { BOARD_FUNCTIONS, BOARD_OFFICERS, CENTRAL_ACTS, DEPT_FUNCTIONS, DEPT_OFFICERS, GALLERY, SOURCE_URL, STATE_ACTS, WELFARE_BOARD, type Act, type Bi, type Official } from "@/lib/public/labour-info";
import { ActsExplorer, type ActRow } from "./ActsExplorer";
import { Tabs } from "./Tabs";

async function context() {
  const [t, locale] = await Promise.all([getTranslations("public"), getLocale()]);
  return { t, lang: (locale === "te" ? "te" : "en") as "en" | "te" };
}

export async function SourceLine({ page }: { page: string }) {
  const { t } = await context();
  return <p className="small muted mb-0">{t("labour.sourceLine")} <a href={`${SOURCE_URL}${page}`} rel="noopener noreferrer" target="_blank">{t("labour.sourceLink")}</a></p>;
}

export async function DepartmentRoles() {
  const { t, lang } = await context();
  const list = (rows: Bi[]) => <ol className="ruled-list">{rows.map((f) => <li key={f.en}>{f[lang]}</li>)}</ol>;
  return (
    <section aria-labelledby="roles-h" className="stack">
      <h2 id="roles-h" className="section-title">{t("labour.rolesTitle")}</h2>
      <p>{t("labour.rolesLede")}</p>
      <Tabs label={t("labour.rolesTitle")} items={[
        { key: "dept", label: t("labour.tabsDept"), badge: DEPT_FUNCTIONS.length, content: <><h3>{t("labour.deptFunctions")}</h3>{list(DEPT_FUNCTIONS)}</> },
        { key: "board", label: t("labour.tabsBoard"), badge: BOARD_FUNCTIONS.length, content: <><h3>{t("labour.boardFunctions")}</h3>{list(BOARD_FUNCTIONS)}</> },
        { key: "welfare", label: t("labour.tabsWelfare"), content: <><h3>{t("labour.welfareBoard")}</h3>{WELFARE_BOARD.map((p) => <p key={p.en}>{p[lang]}</p>)}</> },
      ]} />
      <SourceLine page="rolesofdepartment" />
    </section>
  );
}

export async function WhoIsWho() {
  const { t, lang } = await context();
  const table = (title: string, rows: Official[]) => (
    <div className="table-wrap">
      <table className="data">
        <caption className="table-caption">{title}</caption>
        <thead><tr>{["officer", "post", "office", "contact"].map((k) => <th key={k} scope="col">{t(`labour.${k}` as never)}</th>)}</tr></thead>
        <tbody>
          {rows.map((o) => (
            <tr key={`${o.name}-${o.post.en}`}>
              <td><strong>{o.name}</strong></td>
              <td>{o.post[lang]}{o.additional && <span className="muted"> ({t("labour.additionalCharge")})</span>}</td>
              <td>{o.office[lang]}</td>
              <td className="mono">{o.phone !== "-" && <>{o.phone}<br /></>}{o.email}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
  return (
    <section aria-labelledby="who-h" className="stack">
      <h2 id="who-h" className="section-title">{t("labour.whoTitle")}</h2>
      <p>{t("labour.whoLede")}</p>
      <Tabs label={t("labour.whoTitle")} items={[
        { key: "dept", label: t("labour.deptOfficers"), badge: DEPT_OFFICERS.length, content: table(t("labour.deptOfficers"), DEPT_OFFICERS) },
        { key: "board", label: t("labour.boardOfficers"), badge: BOARD_OFFICERS.length, content: table(t("labour.boardOfficers"), BOARD_OFFICERS) },
      ]} />
      <SourceLine page="ContactUs" />
    </section>
  );
}

export async function ActsSection() {
  const { t, lang } = await context();
  const row = (a: Act, group: ActRow["group"]): ActRow => ({ title: a.title, desc: a.desc[lang], group, more: ACT_ABOUT[a.title]?.[lang], pdf: ACT_PDF[a.title] ? openUrl(ACT_PDF[a.title]) : undefined });
  const acts = [...STATE_ACTS.map((a) => row(a, "state")), ...CENTRAL_ACTS.filter((a) => a.construction).map((a) => row(a, "construction")), ...CENTRAL_ACTS.filter((a) => !a.construction).map((a) => row(a, "other"))];
  return (
    <section aria-labelledby="acts-h" className="stack">
      <h2 id="acts-h" className="section-title">{t("labour.actsTitle")}</h2>
      <p>{t("labour.actsLede")}</p>
      <ActsExplorer acts={acts} labels={{
        openAct: t("labour.openAct"), all: t("labour.filterAll"), state: t("labour.stateActs"), construction: t("labour.centralConstruction"), other: t("labour.filterOthers"),
        search: t("labour.searchActs"), hint: t("labour.searchActsHint"), none: t("labour.noActs"), shown: t.raw("labour.actsShown") as string,
      }} />
      <SourceLine page="Actspage" />
    </section>
  );
}

export async function Gallery({ limit = 12 }: { limit?: number }) {
  const { t } = await context();
  return (
    <section aria-label={t("labour.galleryTitle")} className="stack">
      <h2 className="section-title">{t("labour.galleryTitle")}</h2>
      <ul className="gallery">
        {GALLERY.slice(0, limit).map((g) => <li key={g.n}><a href={g.src} target="_blank" rel="noopener noreferrer"><img src={g.src} alt={t("labour.photoAlt", { n: g.n, total: GALLERY.length })} loading="lazy" width={960} height={640} /></a></li>)}
      </ul>
      <SourceLine page="" />
    </section>
  );
}
