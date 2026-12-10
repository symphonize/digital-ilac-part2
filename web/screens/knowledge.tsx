// DEM-06 and DEM-07: S06 knowledge library, S09 knowledge assistant, S38 restricted access test.
import Link from "next/link";
import { getLocale } from "next-intl/server";
import { ActionForm } from "@/components/ActionForm";
import { Assistant } from "@/components/Assistant";
import { call, read } from "@/lib/api";
import { CHOICES } from "@/lib/bocw-form";
import { slugFor } from "@/lib/pages";
import { ROLE_LIST } from "@/lib/roles";
import type { Passage, SecurityEvent, Source, ScreenProps } from "./types";
import { Chip, Field, Select, words } from "./ui";

const AUDIENCE = ROLE_LIST.filter((r) => ["facilitation", "publisher", "supervisor", "counsellor", "restricted"].includes(r));
const asLines = (passages: Source["versions"][number]["passages"]) => passages.map((p) => [p.section, p.body_en, p.body_te].filter(Boolean).join(" | ")).join("\n");

async function PassageLines({ id, defaultValue }: { id: string; defaultValue?: string }) {
  const { t } = await words();
  return (
    <div className="field wide">
      <label htmlFor={id}>{t("passages")}</label>
      <textarea id={id} name="passages" required rows={6} className="input" defaultValue={defaultValue} placeholder="1 | English text | తెలుగు పాఠ్యం" />
      <span className="muted">{t("passageHelp")}</span>
    </div>
  );
}

export async function Library() {
  const [sources, { f, v, t, date, time, name }] = await Promise.all([read<Source[]>("list_sources"), words()]);
  const today = new Date().toISOString().slice(0, 10);
  return (
    <>
      <p className="notice">{t("libraryNote")}</p>
      {sources.length === 0 && <p className="panel">{t("noRecords")}</p>}
      <ul className="stack">
        {sources.map((d) => {
          const draft = d.versions.find((x) => x.status === "draft");
          const latest = d.versions[0];
          return (
            <li key={d.id} className="panel">
              <div className="card-head">
                <h2>{name({ name_en: d.title_en, name_te: d.title_te })}</h2>
                <Chip value={d.status === "published" ? "verified" : d.status === "withdrawn" ? "rejected" : "pending"} label={v(`source_${d.status}`)} />
              </div>
              <p className="muted"><span className="mono">{d.reference}</span> · {t("route")}: {d.route_en} · {t("audience")}: {d.audience.map((r) => v(`role_${r}`)).join(", ")}{d.centre_code && ` · ${f("centre")} ${d.centre_code}`}{d.district && ` · ${f("district")}: ${d.district}`}</p>
              {d.withdrawn_reason && <p className="notice notice-error">{t("withdrawnBecause")} {d.withdrawn_reason}</p>}
              {d.versions.map((x) => (
                <details key={x.id}>
                  <summary className="link-button">
                    {t("version")} {x.version} · {v(`ver_${x.status}`)} · {t("effective")} {date(x.effective_date)}
                    {x.valid_until && ` · ${t("validUntil", { date: date(x.valid_until) })}`}
                    {x.status === "published" && x.effective_date > today && ` · ${t("sourceScheduled")}`}
                    {x.status === "published" && x.valid_until && x.valid_until < today && ` · ${t("sourceExpired")}`}
                    {" · "}{x.by_name} · {time(x.created_at)}
                  </summary>
                  <p className="muted">{x.change_note}</p>
                  <ul className="rows">{x.passages.map((p) => <li key={p.id} className="event"><strong>{t("section")} {p.section}</strong><span>{p.body_en}</span>{p.body_te && <span lang="te">{p.body_te}</span>}</li>)}</ul>
                </details>
              ))}
              {d.status !== "withdrawn" && draft && (
                <ActionForm action="publish_source" className="step" key={draft.id}>
                  <input type="hidden" name="version_id" value={draft.id} />
                  <button className="btn btn-main">{t("publishVersion", { n: draft.version })}</button>
                </ActionForm>
              )}
              {d.status !== "withdrawn" && !draft && (
                <details>
                  <summary className="link-button">{t("amend")}</summary>
                  <ActionForm action="save_source" className="step" key={latest.id}>
                    <input type="hidden" name="document_id" value={d.id} />
                    <div className="form-grid">
                      <Field name="effective_date" id={`eff-${d.id}`} label={t("effectiveDate")} type="date" required defaultValue={today} />
                      <Field name="valid_until" id={`exp-${d.id}`} label={t("validUntilDate")} type="date" defaultValue={latest.valid_until ?? ""} />
                      <Field name="change_note" id={`note-${d.id}`} label={t("changeNote")} required minLength={5} maxLength={300} wide />
                      <PassageLines id={`passages-${d.id}`} defaultValue={asLines(latest.passages)} />
                    </div>
                    <button className="btn">{t("saveDraft")}</button>
                  </ActionForm>
                </details>
              )}
              {d.status === "published" && (
                <ActionForm action="withdraw_source" className="step">
                  <input type="hidden" name="document_id" value={d.id} />
                  <div className="form-grid"><Field name="reason" id={`wd-${d.id}`} label={t("reason")} required minLength={5} maxLength={300} wide /></div>
                  <button className="btn">{t("withdrawSource")}</button>
                </ActionForm>
              )}
            </li>
          );
        })}
      </ul>
      <ActionForm action="save_source" className="panel" reset>
        <div className="card-head"><h2>{t("newSource")}</h2></div>
        <div className="form-grid">
          <Field name="reference" id="source-reference" label={f("ref")} required pattern="[A-Za-z0-9][A-Za-z0-9\/_\-]{2,40}" />
          <Field name="title_en" label={t("titleEn")} required minLength={3} maxLength={200} />
          <Field name="title_te" label={t("titleTe")} maxLength={200} lang="te" />
          <Field name="route_en" label={t("route")} required minLength={3} maxLength={200} />
          <Field name="effective_date" label={t("effectiveDate")} type="date" required defaultValue={today} />
          <Field name="valid_until" id="source-valid-until" label={t("validUntilDate")} type="date" />
          <Select name="district" id="source-district" label={t("districtScope")} blank options={CHOICES.district.map((dist) => [dist, dist])} />
          <Field name="change_note" label={t("changeNote")} required minLength={5} maxLength={300} wide />
          <PassageLines id="source-passages" />
        </div>
        <fieldset className="checks">
          <legend>{t("audience")}</legend>
          {AUDIENCE.map((r) => <label key={r}><input type="checkbox" name="audience" value={r} defaultChecked={r === "facilitation" || r === "publisher"} /> {v(`role_${r}`)}</label>)}
        </fieldset>
        <div className="checks"><label><input type="checkbox" name="centre_only" value="true" /> {t("centreOnly")}</label></div>
        <button className="btn btn-main">{t("saveDraft")}</button>
      </ActionForm>
    </>
  );
}

async function Cited({ id }: { id: string }) {
  const [result, { v, t, name, date }, locale] = await Promise.all([call<Passage & { denied?: string; reference: string }>("open_citation", { passage_id: id }), words(), getLocale()]);
  if ("error" in result) return <p className="notice notice-error">{t("notFound")}</p>;
  const p = result.data;
  if (p.denied) return <p className="notice notice-error" role="alert">{v(`denied_${p.denied}`)} <span className="mono">{p.reference}</span></p>;
  return (
    <section className="panel cited">
      <div className="card-head"><h2>{name({ name_en: p.title_en, name_te: p.title_te })}</h2>{p.superseded && <Chip value="review" label={t("supersededBy", { n: p.current_version })} />}</div>
      <p className="muted"><span className="mono">{p.reference}</span> · {t("version")} {p.version} · {t("section")} {p.section} · {t("effective")} {date(p.effective_date)}{p.valid_until && ` · ${t("validUntil", { date: date(p.valid_until) })}`}{p.district && ` · ${p.district}`}</p>
      <p>{(locale === "te" && p.body_te) || p.body_en}</p>
    </section>
  );
}

const LABELS = ["slowAnswer", "question", "answerIn", "ask", "answering", "unavailable", "blocked", "unsupported", "createReferral", "warning", "answer", "draft", "draftNote", "routeExact", "routeSearch", "composed", "quoted", "referTo", "sources", "openSource", "version", "section", "effective", "expires",
  "stop_switched_off", "stop_not_permitted", "stop_access_revoked", "stop_source_changed"];

export async function KnowledgeAssistant({ query }: ScreenProps) {
  const [status, { t }, locale] = await Promise.all([read<{ enabled: boolean; allowed: boolean }>("assistant_status"), words(), getLocale()]);
  const labels = Object.fromEntries(LABELS.map((key) => [key, t(key)]));
  return (
    <>
      {query.cite && <Cited id={query.cite} />}
      {!status.enabled ? <p className="notice">{t("stop_switched_off")}</p>
        : !status.allowed ? <p className="notice notice-error">{t("stop_not_permitted")}</p>
          : <Assistant labels={labels} language={locale === "te" ? "te" : "en"} citePath={`/${slugFor("S09")}`} />}
    </>
  );
}

/** S38: an officer of another centre tries a protected record, source and change, and sees each refusal. */
export async function RestrictedAccess({ query }: ScreenProps) {
  const [targets, { v, t }] = await Promise.all([read<{ person: { id: string; ref: string } | null; passage: { id: string; ref: string } | null }>("probe_targets"), words()]);
  const { person, passage } = targets;
  let result: { refused: boolean; reference?: string } | null = null;
  if (query.try === "record" && person) {
    const found = await call<unknown>("get_person", { id: person.id });
    const refused = "error" in found || found.data === null;
    result = { refused, reference: refused ? (await read<{ reference: string }>("record_denial", { kind: "record", target: person.id })).reference : undefined };
  } else if (query.try === "citation" && passage) {
    const found = await read<{ denied?: string; reference?: string }>("open_citation", { passage_id: passage.id });
    result = { refused: !!found.denied, reference: found.denied ? found.reference : undefined };
  } else if (query.try === "action" && person) {
    const made = await call("set_document", { person_id: person.id, kind: "identity", status: "received" });
    const refused = "error" in made;
    result = { refused, reference: refused ? (await read<{ reference: string }>("record_denial", { kind: "action", target: person.id })).reference : undefined };
  }
  const events = await read<SecurityEvent[]>("list_security_events");
  const tries = [
    ["record", person?.ref, t("tryRecord")], ["citation", passage?.ref, t("trySource")], ["action", person?.ref, t("tryChange")],
  ] as const;
  return (
    <>
      <p className="muted">{t("restrictedAccessHelp")}</p>
      <ul className="panel rows">
        {tries.map(([key, ref, label]) => (
          <li key={key}>
            <span>{label} {ref && <span className="mono">{ref}</span>}</span>
            {ref ? <Link className="btn btn-small" href={`/${slugFor("S38")}?try=${key}`}>{t("attempt")}</Link> : <span className="muted">{t("noRecords")}</span>}
          </li>
        ))}
      </ul>
      {result && <p className={result.refused ? "notice notice-ok" : "notice notice-error"} role="status">{v(`try_${query.try}`)}: {t(result.refused ? "accessRefused" : "accessAllowed")} {result.reference && <span className="mono">{result.reference}</span>}</p>}
      <h2>{t("securityEvents")}</h2>
      <SecurityEvents events={events} />
    </>
  );
}

export async function SecurityEvents({ events }: { events: SecurityEvent[] }) {
  const { f, v, t, time } = await words();
  if (!events.length) return <p className="panel">{t("noRecords")}</p>;
  return (
    <div className="table-wrap">
      <table>
        <thead><tr><th>{f("ref")}</th><th>{t("when")}</th><th>{t("who")}</th><th>{t("whatHappened")}</th><th>{t("note")}</th></tr></thead>
        <tbody>{events.map((e) => <tr key={e.id}><td className="mono">{e.ref}</td><td>{time(e.at)}</td><td>{e.by_name}{e.role && <><br /><span className="muted">{v(`role_${e.role}`)}</span></>}</td><td>{v(`sec_${e.kind}`)}</td><td>{e.detail}</td></tr>)}</tbody>
      </table>
    </div>
  );
}
