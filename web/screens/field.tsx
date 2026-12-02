// S16 worksite registry, S17 field capture, S18 sync and reconciliation.
import { getMessages } from "next-intl/server";
import { ActionForm } from "@/components/ActionForm";
import { DeviceQueue, FieldCapture, type FieldText, type ServerRecord } from "@/components/Field";
import { read } from "@/lib/api";
import { slugFor } from "@/lib/pages";
import type { ConfigVersion, FieldRecord, PersonRow, ScreenProps, Worksite } from "./types";
import { Chip, Field, words } from "./ui";

const fieldText = async () => (await getMessages()).field as unknown as FieldText;

export async function Worksites({ query }: ScreenProps) {
  const q = query.q ?? "";
  const [sites, { f, t }] = await Promise.all([read<Worksite[]>("list_worksites", { q }), words()]);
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
            <thead><tr><th>{f("ref")}</th><th>{t("siteName")}</th><th>{t("employer")}</th><th>{f("address")}</th><th>{t("fieldRecords")}</th></tr></thead>
            <tbody>{sites.map((s) => <tr key={s.id}><td>{s.ref}</td><td>{s.name}</td><td>{s.employer}</td><td>{s.address}</td><td>{s.records}</td></tr>)}</tbody>
          </table>
        </div>
      )}
      <ActionForm action="add_worksite" className="panel" reset>
        <h2>{t("addSite")}</h2>
        <div className="form-grid">
          <Field name="name" label={t("siteName")} required minLength={3} maxLength={150} />
          <Field name="employer" label={t("employer")} required minLength={2} maxLength={150} />
          <Field name="address" label={f("address")} required minLength={3} maxLength={300} wide />
        </div>
        <button className="btn btn-main">{t("addSite")}</button>
      </ActionForm>
    </>
  );
}

export async function Capture({ user }: ScreenProps) {
  const [sites, versions, people, text, { name }] = await Promise.all([
    read<Worksite[]>("list_worksites"), read<ConfigVersion[]>("list_config"), read<PersonRow[]>("list_persons"), fieldText(), words(),
  ]);
  const rule = versions.find((c) => c.key === "field" && c.status === "active")!;
  if (!sites.length) return <p className="panel"><a href={`/${slugFor("S16")}`}>{text.addSiteFirst}</a></p>;
  return (
    <FieldCapture owner={user.role} t={text} version={rule.version} required={rule.value.required} link={`/${slugFor("S18")}`}
      sites={sites.map((s) => ({ id: s.id, name: s.name, text: `${s.employer} · ${s.name} · ${s.ref}` }))}
      workers={people.filter((p) => p.status !== "linked").map((p) => ({ ref: p.ref, text: `${name(p)} · ${p.ref}` }))} />
  );
}

export async function SyncScreen({ user }: ScreenProps) {
  const [records, text, { v, t, time }] = await Promise.all([read<FieldRecord[]>("list_field_records"), fieldText(), words()]);
  const supervisor = user.role === "supervisor";
  const conflicts = records.filter((r) => r.status === "conflict");
  const compare = (r: FieldRecord) => {
    const rows: [string, (x: NonNullable<FieldRecord["other"]>) => React.ReactNode][] = [
      [text.entryMode, (x) => text[x.entry_mode]], [text.activity, (x) => x.activity], [text.worker, (x) => x.worker_ref],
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
      <h2>{t("serverRecords")}</h2>
      {records.length === 0 ? <p className="panel">{t("noRecords")}</p> : (
        <div className="table-wrap">
          <table>
            <thead><tr><th>{text.reference}</th><th>{text.worksite}</th><th>{text.kind}</th><th>{text.capturedAt}</th><th>{text.receivedAt}</th><th>{text.capturedBy}</th><th>{text.status}</th></tr></thead>
            <tbody>
              {records.map((r) => (
                <tr key={r.id}>
                  <td className="mono">{r.ref}</td><td>{r.worksite}</td><td>{text[r.kind]}<br /><span className="muted">{text[r.entry_mode]}</span></td>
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
