// A worker opened from the registry: who they are, their registration, and the documents uploaded for them and their family.
import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { read } from "@/lib/api";
import type { FullApplication } from "@/lib/bocw-form";
import { slugFor } from "@/lib/pages";
import { Documents } from "./documents";
import { documentLinks } from "./documents-on-file";
import { Details, Members } from "./person";
import { Bocw } from "./registry-extra";
import type { HouseholdExtra, Record360, ScreenProps } from "./types";
import { Chip, words } from "./ui";

export async function WorkerRecord({ user, id }: { user: ScreenProps["user"]; id: string }) {
  const [record, { f, v, t, name }] = await Promise.all([read<Record360 | null>("get_person", { id }), words()]);
  const back = <p className="links"><Link href={`/${slugFor("S10")}`}>{t("allWorkers")}</Link></p>;
  if (!record) return <>{back}<p className="notice notice-error">{t("notFound")}</p></>;
  const p = record.person;
  const desk = p.status !== "linked" && (user.role === "registration" || user.role === "alo");
  const [extra, application, family, la01] = await Promise.all([
    read<HouseholdExtra>("get_household", { id }),
    record.bocw_app ? read<FullApplication | null>("get_bocw", { id: record.bocw_app.id }) : null,
    // The member's own papers; the worker's uploads are shown above.
    Promise.all(record.members.map(async (m) => ({ m, files: (await documentLinks(m.id)).filter((x) => x.key.startsWith("counselling-")) }))),
    getTranslations("la01"),
  ]);
  return (
    <>
      {back}
      <div className="record-head worker-head">
        <div><h2>{name(p)}</h2><p className="muted">{p.ref}</p></div>
        <Chip value={p.status} label={v(p.status)} />
        <div className="actions">
          <Link className="btn btn-main" href={`/${slugFor("S13")}?id=${p.id}`}>{t("developmentPlan")}</Link>
          <Link className="btn" href={`/${slugFor("S12")}?id=${p.id}`}>{t("household")}</Link>
          <a className="btn" href={`/print/la-01?id=${p.id}`} target="_blank">{la01("print")}</a>
        </div>
      </div>
      {p.status === "linked" && <p className="notice notice-error">{t("linkedNotice")} <Link href={`/${slugFor("S10")}?id=${p.linked_to}`}>{t("openLinked")}</Link></p>}

      <h2>{t("details")}</h2>
      <Details record={record} user={user} />

      <h2>{t("uploadedDocuments")}</h2>
      {application && application.files.length > 0 && (
        <ul className="panel rows file-list">
          {application.files.map((x) => (
            <li key={x.kind}><span>{f(`file_${x.kind}`)}</span><a className="btn btn-small" href={`/bocw-files/${application.id}/${x.kind}`} target="_blank" rel="noreferrer">{t("view")}</a></li>
          ))}
        </ul>
      )}
      <Documents record={record} receive={desk} />

      <Bocw record={record} extra={extra} edit={desk ? user.role : undefined} />

      <h2>{t("familyMembers")}</h2>
      <Members record={record} />
      {family.some((x) => x.files.length > 0) && (
        <ul className="panel rows">
          {family.filter((x) => x.files.length > 0).map(({ m, files }) => (
            <li key={m.id}><span><strong>{m.name}</strong></span><span className="links">{files.map((x) => <a key={x.key} href={x.href} target="_blank" rel="noreferrer">{x.label}</a>)}</span></li>
          ))}
        </ul>
      )}
    </>
  );
}
