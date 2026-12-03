// S16 worksite registry, S17 field capture, S18 sync and reconciliation.
import { getMessages } from "next-intl/server";
import { ActionForm } from "@/components/ActionForm";
import { DeviceQueue, FieldCapture, type FieldText, type ServerRecord } from "@/components/Field";
import { read } from "@/lib/api";
import { slugFor } from "@/lib/pages";
import type { ConfigVersion, FieldRecord, ScreenProps, Worksite } from "./types";
import { Chip, Field, Select, words } from "./ui";

type FieldDetail = FieldRecord & { address: string; geo_image: string | null; lat: string | null; lng: string | null };

const fieldText = async () => (await getMessages()).field as unknown as FieldText;

export async function Worksites({ query, user }: ScreenProps) {
  const q = query.q ?? "";
  const [sites, readiness, { f, t }] = await Promise.all([read<Worksite[]>("list_worksites", { q }), read<Readiness>("list_readiness"), words()]);
  return (
    <>
      <form method="get" className="search">
        <label htmlFor="q" className="sr-only">{t("search")}</label>
        <input id="q" name="q" defaultValue={q} placeholder={t("siteSearch")} className="input" />
        <button className="btn">{t("search")}</button>
      </form>
      {sites.length === 0 ? <p className="panel">{t("noRecords")}</p> : (
        <div className="table-wrap">
          <table>
            <thead><tr><th>{f("ref")}</th><th>{t("siteName")}</th><th>{t("employer")}</th><th>{f("address")}</th><th>{t("fieldRecords")}</th>{readiness.enabled && <th>{t("rdTitleShort")}</th>}</tr></thead>
            <tbody>{sites.map((s) => {
              const last = readiness.rows.find((r) => r.worksite_id === s.id);
              return <tr key={s.id}><td>{s.ref}</td><td>{s.name}</td><td>{s.employer}</td><td>{s.address}</td><td>{s.records}</td>{readiness.enabled && <td>{last ? <Chip value={last.decision === "ready" ? "verified" : last.decision === "not_ready" ? "rejected" : "review"} label={t(`rd_${last.decision}`)} /> : "—"}</td>}</tr>;
            })}</tbody>
          </table>
        </div>
      )}
      {user.role !== "training" && <ActionForm action="add_worksite" className="panel" reset>
        <h2>{t("addSite")}</h2>
        <div className="form-grid">
          <Field name="name" label={t("siteName")} required minLength={3} maxLength={150} />
          <Field name="employer" label={t("employer")} required minLength={2} maxLength={150} />
          <Field name="address" label={f("address")} required minLength={3} maxLength={300} wide />
        </div>
        <button className="btn btn-main">{t("addSite")}</button>
      </ActionForm>}
      {readiness.enabled && sites.length > 0 && <ReadinessChecklist sites={sites} rows={readiness.rows} />}
    </>
  );
}

type Readiness = { enabled: boolean; rows: { id: string; ref: string; worksite_id: string; worksite: string; employer: string; permission_ref: string; visit_date: string; decision: string; recheck_date: string | null; by_name: string | null; restriction: string | null }[] };

/** LA-06 Worksite Permission and Readiness Checklist. The Administrator switches it on or off in the rules. */
async function ReadinessChecklist({ sites, rows }: { sites: Worksite[]; rows: Readiness["rows"] }) {
  const { f, t, date } = await words();
  const today = new Date().toISOString().slice(0, 10);
  const status = ["met", "not_met", "not_applicable"].map((k) => [k, t(`rd_${k}`)] as [string, string]);
  return (
    <>
      <h2>{t("rdTitle")}</h2>
      <p className="muted">{t("rdHelp")}</p>
      {rows.length > 0 && (
        <ul className="panel rows">
          {rows.slice(0, 8).map((r) => (
            <li key={r.id}>
              <span className="mono">{r.ref}</span><span><strong>{r.worksite}</strong> · {r.employer}</span>
              <span>{date(r.visit_date)}</span><Chip value={r.decision === "ready" ? "verified" : r.decision === "not_ready" ? "rejected" : "review"} label={t(`rd_${r.decision}`)} />
              <span className="muted">{r.restriction ?? ""}{r.recheck_date ? ` ${t("rdRecheck")}: ${date(r.recheck_date)}` : ""}</span>
            </li>
          ))}
        </ul>
      )}
      <ActionForm action="add_readiness_check" className="panel" reset>
        <div className="form-grid">
          <Select name="worksite_id" label={t("siteName")} required blank options={sites.map((s) => [s.id, `${s.employer} · ${s.name}`])} />
          <Field name="permission_ref" label={t("rdPermission")} required minLength={2} maxLength={80} />
          <Field name="valid_until" label={t("rdValidUntil")} type="date" />
          <Field name="visit_date" label={t("rdVisitDate")} type="date" required defaultValue={today} />
          <Field name="activity_category" label={t("rdCategory")} maxLength={120} />
          <Field name="site_host" label={t("rdHost")} required minLength={2} maxLength={120} />
          <Field name="trainer" label={t("rdTrainer")} required minLength={2} maxLength={120} />
          <Field name="officer" label={t("rdOfficer")} required minLength={2} maxLength={120} />
          <Field name="permitted_activity" label={t("rdPermitted")} maxLength={300} wide />
          <Field name="capacity" label={t("rdCapacity")} type="number" min={0} max={5000} />
        </div>
        <div className="table-wrap">
          <table>
            <thead><tr><th>#</th><th>{t("rdParticulars")}</th><th>{f("status")}</th><th>{t("rdObservation")}</th><th>{t("rdAction")}</th><th>{t("rdPerson")}</th></tr></thead>
            <tbody>
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <tr key={n}>
                  <td>{n}</td><td>{t(`rdItem${n}`)}</td>
                  <td><select name={`status_${n}`} className="input" required aria-label={t(`rdItem${n}`)} defaultValue=""><option value="" disabled>—</option>{status.map(([k, x]) => <option key={k} value={k}>{x}</option>)}</select></td>
                  <td><input name={`observation_${n}`} className="input" maxLength={300} aria-label={t("rdObservation")} /></td>
                  <td><input name={`action_${n}`} className="input" maxLength={300} aria-label={t("rdAction")} /></td>
                  <td><input name={`person_${n}`} className="input" maxLength={120} aria-label={t("rdPerson")} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="form-grid">
          <Field name="deficiencies" label={t("rdDeficiencies")} maxLength={500} wide />
          <Select name="decision" label={t("rdDecision")} required blank options={["ready", "ready_with_restriction", "not_ready"].map((k) => [k, t(`rd_${k}`)])} />
          <Field name="restriction" label={t("rdRestriction")} maxLength={300} />
          <Field name="recheck_date" label={t("rdRecheck")} type="date" />
        </div>
        <p className="muted">{t("rdNote")}</p>
        <button className="btn btn-main">{t("rdSave")}</button>
      </ActionForm>
    </>
  );
}

export async function Capture({ user }: ScreenProps) {
  const [sites, versions, text] = await Promise.all([read<Worksite[]>("list_worksites"), read<ConfigVersion[]>("list_config"), fieldText()]);
  const rule = versions.find((c) => c.key === "field" && c.status === "active")!;
  if (!sites.length) return <p className="panel"><a href={`/${slugFor("S16")}`}>{text.addSiteFirst}</a></p>;
  return (
    <FieldCapture owner={user.role} t={text} version={rule.version} required={rule.value.required} link={`/${slugFor("S18")}`}
      outreach={`/${slugFor("S44")}`}
      sites={sites.map((s) => ({ id: s.id, name: s.name, employer: s.employer, address: s.address, text: `${s.employer} · ${s.name} · ${s.ref}` }))} />
  );
}

export async function SyncScreen({ user, query }: ScreenProps) {
  const [records, text, { v, t, time }] = await Promise.all([read<FieldRecord[]>("list_field_records"), fieldText(), words()]);
  const detail = query.id ? await read<FieldDetail | null>("get_field_record", { id: query.id }) : null;
  const supervisor = user.role === "supervisor";
  const conflicts = records.filter((r) => r.status === "conflict");
  const compare = (r: FieldRecord) => {
    const rows: [string, (x: NonNullable<FieldRecord["other"]>) => React.ReactNode][] = [
      [text.entryMode, (x) => text[x.entry_mode]], [text.activity, (x) => x.activity],
      [text.present, (x) => x.workers_present], [text.notes, (x) => x.notes], [text.capturedAt, (x) => time(x.captured_at)], [text.capturedBy, (x) => x.captured_by_name],
    ];
    return (
      <div className="table-wrap">
        <table>
          <thead><tr><th /><th>{r.ref} · {t("newRecord")}</th><th>{r.other?.ref} · {t("existingRecord")}</th></tr></thead>
          <tbody>{rows.map(([label, get]) => <tr key={label}><th scope="row">{label}</th><td>{get(r) ?? "—"}</td><td>{r.other ? get(r.other) ?? "—" : "—"}</td></tr>)}</tbody>
        </table>
      </div>
    );
  };
  return (
    <>
      {!supervisor && <DeviceQueue owner={user.role} t={text} server={records as ServerRecord[]} captureLink={`/${slugFor("S17")}`} />}
      {(supervisor || conflicts.length > 0) && <h2>{t("conflicts")}</h2>}
      {supervisor && conflicts.length === 0 && <p className="panel">{t("noConflicts")}</p>}
      <ul className="stack">
        {conflicts.map((r) => (
          <li key={r.id} className="panel">
            <div className="case-head"><strong>{r.worksite}</strong><span>{text[r.kind]}</span><Chip value="open" label={text.conflict} /></div>
            {compare(r)}
            {supervisor ? (
              <ActionForm action="resolve_field_conflict">
                <input type="hidden" name="record_id" value={r.id} />
                <div className="field">
                  <label htmlFor={`why-${r.id}`}>{t("reason")}</label>
                  <input id={`why-${r.id}`} name="reason" required minLength={5} maxLength={300} className="input" />
                </div>
                <div className="buttons">
                  <button className="btn btn-main" name="decision" value="discard">{t("discardNew")}</button>
                  <button className="btn" name="decision" value="replace">{t("useNew")}</button>
                  <button className="btn" name="decision" value="keep_both">{t("keepBothRecords")}</button>
                </div>
              </ActionForm>
            ) : <p className="muted">{t("awaitingSupervisor")}</p>}
          </li>
        ))}
      </ul>
      {detail && (
        <section className="panel" id="record">
          <div className="card-head"><h2>{detail.ref}</h2><Chip value={detail.status === "recorded" ? "verified" : detail.status === "conflict" ? "review" : "rejected"} label={v(`field_${detail.status}`)} /></div>
          <dl className="kv">
            <div><dt>{text.company}</dt><dd>{detail.employer}</dd></div>
            <div><dt>{text.worksite}</dt><dd>{detail.worksite}</dd></div>
            <div><dt>{text.siteAddress}</dt><dd>{detail.address}</dd></div>
            <div><dt>{text.kind}</dt><dd>{text[detail.kind]} · {text[detail.entry_mode]}</dd></div>
            <div><dt>{text.activity}</dt><dd>{detail.activity ?? "—"}</dd></div>
            <div><dt>{text.present}</dt><dd>{detail.workers_present ?? "—"}</dd></div>
            <div><dt>{text.notes}</dt><dd>{detail.notes ?? "—"}</dd></div>
            <div><dt>{text.location}</dt><dd>{detail.lat ? `${detail.lat}, ${detail.lng}` : "—"}</dd></div>
            <div><dt>{text.capturedAt}</dt><dd>{time(detail.captured_at)} · {detail.captured_by_name}</dd></div>
            <div><dt>{text.receivedAt}</dt><dd>{time(detail.received_at)}</dd></div>
          </dl>
          {detail.geo_image && (
            <figure>
              {/* eslint-disable-next-line @next/next/no-img-element -- stored picture of the place */}
              <img src={detail.geo_image} alt={text.imageTaken} width={480} height={300} className="geo-image" />
            </figure>
          )}
        </section>
      )}
      <h2>{t("serverRecords")}</h2>
      {records.length === 0 ? <p className="panel">{t("noRecords")}</p> : (
        <div className="table-wrap">
          <table>
            <thead><tr><th>{text.reference}</th><th>{text.company}</th><th>{text.worksite}</th><th>{text.kind}</th><th>{text.capturedAt}</th><th>{text.receivedAt}</th><th>{text.capturedBy}</th><th>{text.status}</th></tr></thead>
            <tbody>
              {records.map((r) => (
                <tr key={r.id}>
                  <td className="mono"><a href={`/${slugFor("S18")}?id=${r.id}#record`}>{r.ref}</a></td><td>{r.employer}</td><td>{r.worksite}</td><td>{text[r.kind]}<br /><span className="muted">{text[r.entry_mode]}</span></td>
                  <td>{time(r.captured_at)}</td><td>{time(r.received_at)}</td><td>{r.captured_by_name}</td>
                  <td><Chip value={r.status === "recorded" ? "verified" : r.status === "conflict" ? "review" : "rejected"} label={v(`field_${r.status}`)} />{r.resolution_reason && <><br /><span className="muted">{r.resolved_by_name}: {r.resolution_reason}</span></>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
