// S65 Worksite readiness (LA-06): the field officer records it in Field capture; the training officer verifies it here.
import { getMessages } from "next-intl/server";
import Link from "next/link";
import { ActionForm } from "@/components/ActionForm";
import { Reveal } from "@/components/Reveal";
import { read } from "@/lib/api";
import { slugFor } from "@/lib/pages";
import { buildingFor } from "@/lib/site-picture";
import type { ScreenProps } from "./types";
import { Chip, Field, words } from "./ui";

export type ReadinessRow = {
  id: string; ref: string; worksite_id: string; worksite: string; employer: string; address: string; location: string | null; permission_ref: string; valid_until: string | null; visit_date: string; trip_ref: string | null; batch_ref: string | null;
  activity_category: string | null; site_host: string; trainer: string; officer: string | null; permitted_activity: string | null; participant_category: string | null; capacity: number | null;
  deficiencies: string | null; corrective_action: string | null; action_person: string | null; decision: string; restriction: string | null; recheck_date: string | null; status: string; verify_note: string | null; verified_at: string | null;
  by_name: string | null; at: string; has_evidence: boolean; items: { status: string; observation: string; action: string; person: string }[];
};
export type Readiness = { enabled: boolean; rows: ReadinessRow[] };

export const readinessLabels = async () => ((await getMessages()) as unknown as { readiness: Record<string, string> }).readiness;
const TONE: Record<string, string> = { submitted: "review", verified: "verified", returned: "returned" };

/** The image taken at the site, or the picture held for the worksite when none was taken. */
export function SitePicture({ r, small }: { r: ReadinessRow; small?: boolean }) {
  const stored = buildingFor(r.worksite_id);
  return (
    <figure className={small ? "site-thumb" : "site-picture"}>
      {/* eslint-disable-next-line @next/next/no-img-element -- a stored file or a picture held with the application */}
      <img src={r.has_evidence ? `/readiness-files/${r.id}` : stored.src} alt={r.worksite} />
      {!small && <figcaption className="muted">{r.worksite} · {r.employer}{!r.has_evidence && <><br />{stored.credit}</>}</figcaption>}
    </figure>
  );
}

export async function ReadinessFacts({ r }: { r: ReadinessRow }) {
  const [l, { date }] = await Promise.all([readinessLabels(), words()]);
  const rows: [string, string | number | null | undefined][] = [
    [l.worksite, `${r.worksite} · ${r.employer}`], [l.location, r.location ?? r.address], [l.permission_ref, r.permission_ref], [l.valid_until, r.valid_until && date(r.valid_until)], [l.visit_date, date(r.visit_date)],
    [l.trip_ref, r.trip_ref], [l.batch_ref, r.batch_ref], [l.activity_category, r.activity_category], [l.site_host, r.site_host], [l.trainer, r.trainer], [l.officer, r.officer],
    [l.permitted_activity, r.permitted_activity], [l.participant_category, r.participant_category], [l.capacity, r.capacity], [l.deficiencies, r.deficiencies], [l.corrective_action, r.corrective_action], [l.action_person, r.action_person],
    [l.decision, l[r.decision]], [l.restriction, r.restriction], [l.recheck_date, r.recheck_date && date(r.recheck_date)], [l.recordedBy, r.by_name], [l.verification, r.verify_note]];
  return (
    <>
      <dl className="kv">{rows.filter(([, x]) => x !== null && x !== undefined && x !== "").map(([k, x]) => <div key={k}><dt>{k}</dt><dd>{x}</dd></div>)}</dl>
      <div className="table-wrap">
        <table>
          <thead><tr><th>#</th><th>{l.particulars}</th><th>{l.status}</th><th>{l.observation}</th><th>{l.action}</th><th>{l.person}</th></tr></thead>
          <tbody>{r.items.map((i, n) => <tr key={n}><td>{n + 1}</td><td>{l[`item${n + 1}`]}</td><td>{l[i.status]}</td><td>{i.observation || "—"}</td><td>{i.action || "—"}</td><td>{i.person || "—"}</td></tr>)}</tbody>
        </table>
      </div>
    </>
  );
}

export async function ReadinessPage({ user, query }: ScreenProps) {
  const [{ enabled, rows }, l, { t, date }] = await Promise.all([read<Readiness>("list_readiness"), readinessLabels(), words()]);
  const open = rows.find((r) => r.id === query.id);
  const to = (id?: string) => `/${slugFor("S65")}${id ? `?id=${id}` : ""}`;
  if (open)
    return (
      <>
        <p className="links"><Link href={to()}>{l.backToList}</Link> <a href={`/print/la-06?id=${open.id}`} target="_blank">{l.print}</a></p>
        <div className="record-head"><div><h2>{open.worksite}</h2><p className="muted mono">{open.ref}</p></div><Chip value={TONE[open.status]} label={l[`state_${open.status}`]} /></div>
        <section className="panel"><SitePicture r={open} /><ReadinessFacts r={open} /></section>
        {user.role === "training" && open.status === "submitted" && (
          <ActionForm action="verify_readiness" className="panel">
            <h2>{l.verifyTitle}</h2>
            <input type="hidden" name="readiness_id" value={open.id} />
            <div className="form-grid"><Field name="note" label={l.verification} required minLength={5} maxLength={300} wide /></div>
            <div className="buttons"><button className="btn btn-main" name="action" value="verified">{l.verify}</button><button className="btn btn-reject" name="action" value="returned">{l.sendBack}</button></div>
          </ActionForm>
        )}
      </>
    );
  return (
    <>
      {!enabled && <p className="notice">{t("feature_off")}</p>}
      {user.role === "registration" && <p className="links"><Link className="btn btn-main" href={`/${slugFor("S17")}`}>{l.recordNew}</Link></p>}
      {rows.length === 0 ? <p className="panel">{l.none}</p> : (
        <div className="table-wrap">
          <table>
            <thead><tr><th>{l.ref}</th><th>{l.worksite}</th><th>{l.visit_date}</th><th>{l.trip_ref}</th><th>{l.decision}</th><th>{l.state}</th><th /></tr></thead>
            <tbody>{rows.map((r) => <tr key={r.id}><td className="mono">{r.ref}</td><td><SitePicture r={r} small />{r.worksite}<br /><span className="muted">{r.employer}</span></td><td>{date(r.visit_date)}</td><td>{[r.trip_ref, r.batch_ref].filter(Boolean).join(" · ") || "—"}</td><td>{l[r.decision]}</td><td><Chip value={TONE[r.status]} label={l[`state_${r.status}`]} /></td><td><Link className="btn btn-small" href={to(r.id)}>{l.open}</Link></td></tr>)}</tbody>
          </table>
        </div>
      )}
    </>
  );
}

/** The printed LA-06 with the three signatures it asks for. */
export async function ReadinessSheet({ r, centre }: { r: ReadinessRow; centre: string }) {
  const l = await readinessLabels();
  return (
    <article className="la-sheet">
      <h1>{l.sheetTitle}</h1>
      <p>{centre} · {r.ref}</p>
      <SitePicture r={r} />
      <ReadinessFacts r={r} />
      <p>{l.note}</p>
      <div className="signatures">{[[l.signHost, r.site_host], [l.signTrainer, r.trainer], [l.signOfficer, r.officer ?? ""]].map(([role, name]) => <div key={role}><span>{name}</span><strong>{role}</strong></div>)}</div>
    </article>
  );
}
