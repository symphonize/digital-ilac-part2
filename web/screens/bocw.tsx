// Construction worker registration with the Board: S44 Form XXVII, S45 applications and the Assistant Labour Officer's
// decision, S46 renewal, S47 duplicate and inactive records.
import { CheckCircle2, CreditCard } from "lucide-react";
import Link from "next/link";
import { getLocale, getMessages } from "next-intl/server";
import { ActionForm } from "@/components/ActionForm";
import { BocwForm } from "@/components/BocwForm";
import { Progress, Sheet, type Step } from "@/components/BocwParts";
import { RenewPay } from "@/components/RenewPay";
import { SearchBox } from "@/components/SearchBox";
import { read } from "@/lib/api";
import { CHOICES, choiceText, fieldText, yearsFor, type Application, type ApplicationList, type ApplicationRow, type BoardWorker, type FullApplication, type Member } from "@/lib/bocw-form";
import { slugFor } from "@/lib/pages";
import type { Role } from "@/lib/roles";
import { Figures } from "./figures";
import { ProvisionalIntake } from "./provisional-intake";
import { Decision, ReviewChecks } from "./review";
import type { ConfigVersion, Record360, ScreenProps } from "./types";
import { Chip, Field, words } from "./ui";

export const bocwLabels = async () => ((await getMessages()) as unknown as { bocw: Record<string, string> }).bocw;
const page = (code: string, query = "") => `/${slugFor(code)}${query}`;
const checkPages = () => ({ record: slugFor("S13"), application: slugFor("S45"), correct: slugFor("S44"), renew: slugFor("S46") });
const STATUS = ["pending", "returned", "approved", "rejected"];

export async function BocwRegister({ user, query }: ScreenProps) {
  const l = await bocwLabels();
  const { t } = await words();
  // A returned application is opened again with what was entered.
  if (query.id) {
    const a = await read<FullApplication | null>("get_bocw", { id: query.id });
    if (!a || a.status !== "returned" || a.kind === "renewal") return <p className="panel">{t("noRecords")}</p>;
    return (
      <>
        <p className="notice" role="status">{l.returnedBecause} {a.remarks}</p>
        <BocwForm pages={checkPages()} labels={l} kind={a.kind} applicationId={a.id} initial={a.form as Record<string, string>} family={a.form.family ?? []} />
      </>
    );
  }
  // Either officer may start from a worker's record.
  const record = query.person && (user.role === "registration" || user.role === "alo") ? await read<Record360 | null>("get_person", { id: query.person }) : null;
  const p = record?.person;
  const provisional = !p && query.mode === "provisional";
  const rule = p ? null : (await read<ConfigVersion[]>("list_config")).find((c) => c.key === "intake" && c.status === "active");
  const te = (await getLocale()) === "te";
  const extra = (rule?.value.extra ?? []).map((e) => ({ name: `extra_${e.key}`, label: te ? e.label_te : e.label_en, required: e.required }));
  const initial: Record<string, string> = p ? { name: p.name_en, gender: p.gender ?? "", dob: p.dob ?? "", phone: p.mobile ?? "", door: p.address ?? "", ...(CHOICES.trade.includes(p.occupation as never) ? { trade: p.occupation! } : {}) } : {};
  return (
    <>
      {!p && (
        <div className="tabs">
          <Link href={page("S44")} aria-current={provisional ? undefined : "page"}>{l.tabForm27}</Link>
          <Link href={page("S44", "?mode=provisional")} aria-current={provisional ? "page" : undefined}>{l.tabProvisional}</Link>
        </div>
      )}
      {provisional ? (
        <ProvisionalIntake rule={rule ?? undefined} labels={l} />
      ) : (
        <>
          {p && <p className="notice">{l.forWorker} <strong>{p.name_en}</strong> ({p.ref})</p>}
          <p className="muted">{l.newIntro}</p>
          <BocwForm pages={checkPages()} key={p?.id ?? "new"} labels={l} kind="new" personId={p?.id} initial={initial} family={[]} extra={extra} />
        </>
      )}
    </>
  );
}

/** S63 a worker registered earlier is entered with the old card, by the officer. */
export async function LegacyRegister() {
  const l = await bocwLabels();
  return (
    <>
      <p className="muted">{l.legacyIntro}</p>
      <BocwForm pages={checkPages()} labels={l} kind="legacy" initial={{}} family={[]} />
    </>
  );
}

export async function ApplicationTable({ rows, empty, review }: { rows: ApplicationRow[]; empty: string; review?: boolean }) {
  const [{ f, v, date }, l] = await Promise.all([words(), bocwLabels()]);
  if (!rows.length) return <p className="panel">{empty}</p>;
  return (
    <div className="table-wrap">
      <table>
        <thead><tr><th>{f("worker_no")}</th><th>{f("name")}</th><th>{f("phone")}</th><th>{f("trade")}</th><th>{l.type}</th><th>{l.amount}</th><th>{f("status")}</th><th>{f("created_at")}</th>{review && <th />}</tr></thead>
        <tbody>
          {rows.map((a) => (
            <tr key={a.id}>
              <td><Link className="mono" href={page("S45", `?id=${a.id}`)}>{a.worker_no}</Link>{a.reg_no && <><br /><span className="muted mono">{a.reg_no}</span></>}</td>
              <td>{a.name}</td><td>{a.phone ?? "—"}</td><td>{choiceText(l, a.trade)}</td><td>{l[`kind_${a.kind}`]}</td>
              <td>{a.amount > 0 ? `₹${a.amount}` : "—"}</td>
              <td><Chip value={a.status} label={v(`app_${a.status}`)} /></td>
              <td>{date(a.created_at)}</td>
              {review && <td><Link className="btn btn-small btn-main" href={page("S45", `?id=${a.id}`)}>{l.review}</Link></td>}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export async function BocwFigures({ list, renew = true }: { list: ApplicationList; renew?: boolean }) {
  const l = await bocwLabels();
  const c = list.counts;
  const at = (s: string) => page("S45", `?status=${s}`);
  return <Figures items={[[l.countPending, c.pending, true], [l.countReturned, c.returned], [l.countApproved, c.approved], [l.countRejected, c.rejected], [l.countRegistered, c.registered], [l.countRenewalDue, c.renewal_pending, true], [l.countRenewed, c.renewed]]}
    hrefs={[at("pending"), at("returned"), at("approved"), at("rejected"), undefined, renew ? page("S46") : undefined, undefined]} />;
}

/** S45 new and legacy applications, or S64 renewals: the same list with its own figures and filters. */
async function Applications({ user, query, code, renewals }: ScreenProps & { code: string; renewals: boolean }) {
  const status = STATUS.includes(query.status ?? "") ? query.status! : "";
  const [list, l, { v, t }] = await Promise.all([read<ApplicationList>("list_bocw", { status, q: query.q ?? "" }), bocwLabels(), words()]);
  return (
    <>
      {!renewals && <BocwFigures list={list} renew={user.role !== "supervisor"} />}
      <div className="toolbar">
        <SearchBox path={page(code)} initial={query.q ?? ""} label={t("search")} placeholder={l.searchApplications} button={t("search")} />
        {user.role !== "supervisor" && <Link className="btn btn-main" href={page(renewals ? "S46" : "S44")}>{renewals ? l.renew : l.newApplication}</Link>}
      </div>
      <div className="tabs">
        <Link href={page(code)} aria-current={status ? undefined : "page"}>{l.all}</Link>
        {STATUS.map((s) => <Link key={s} href={page(code, `?status=${s}`)} aria-current={status === s ? "page" : undefined}>{v(`app_${s}`)}</Link>)}
      </div>
      <ApplicationTable rows={list.rows.filter((a) => (a.kind === "renewal") === renewals)} empty={t("noRecords")} />
    </>
  );
}

export async function BocwApplications(props: ScreenProps) {
  return props.query.id ? <ApplicationDetail {...props} /> : <Applications {...props} code="S45" renewals={false} />;
}

export async function RenewalApplications(props: ScreenProps) {
  return <Applications {...props} code="S64" renewals />;
}

const SECTIONS: [title: string, keys: string[]][] = [
  ["workerTitle", ["aadhaar", "name", "father_name", "gender", "dob", "phone", "alternate_phone", "religion", "caste", "sub_caste", "marital_status"]],
  ["bankTitle", ["ifsc", "bank_name", "branch", "account", "account_name"]],
  ["addressTitle", ["state", "district", "mandal", "village", "door", "ward", "landmark", "town", "pincode", "present_address"]],
  ["otherTitle", ["gramg_worker", "job_card", "union_member", "union_name", "union_reg_no"]],
  ["workplaceTitle", ["trade", "training", "employer", "organisation", "work_district", "work_mandal", "work_village", "work_door", "work_pincode"]],
  ["legacyTitle", ["old_reg_id", "old_reg_date", "old_valid_until"]],
];

async function ApplicationDetail({ user, query }: ScreenProps) {
  const [a, l, { f, v, t, date, time }] = await Promise.all([read<FullApplication | null>("get_bocw", { id: query.id! }), bocwLabels(), words()]);
  if (!a) return <p className="panel">{t("noRecords")}</p>;
  const shown = (k: string) => (["dob", "old_reg_date", "old_valid_until"].includes(k) ? date(a.form[k]) : fieldText(l, k, a.form[k]));
  const cash = ["registration", "alo", "supervisor"].includes(user.role) ? await read<{ receipt: string | null; amount: number; by_name: string; captured_at: string } | null>("outreach_receipt", { application_id: a.id }) : null;
  const officer = user.role === "supervisor" && a.status === "pending";
  const photo = a.files.find((x) => x.kind === "photo")?.content;
  const paid = a.payments[0];
  const decided = a.status !== "pending";
  const steps: Step[] = [
    { label: l.tlSubmitted, note: `${a.submitted_by_name ?? "—"} · ${time(a.created_at)}`, state: "done" },
    { label: paid ? l.tlPaid : l.tlNoFee, note: paid ? `₹${paid.amount} · ${paid.txn}` : undefined, state: "done" },
    { label: l.tlOfficer, note: decided ? a.decided_by_name ?? undefined : l.tlWaiting, state: decided ? "done" : "now" },
    { label: decided ? v(`app_${a.status}`) : l.tlDecision, note: a.decided_at ? time(a.decided_at) : undefined, state: a.status === "approved" ? "done" : decided ? "stopped" : "next" },
  ];
  return (
    <>
      {cash?.receipt && <p className="notice">{l.cashRecord.replace("{amount}", `₹${cash.amount}`).replace("{receipt}", cash.receipt).replace("{officer}", cash.by_name).replace("{date}", time(cash.captured_at))}</p>}
      <p><Link href={page("S45")}>← {l.allApplications}</Link></p>
      {query.done === "sent" && <p className="notice notice-ok" role="status">{l.sent}</p>}
      <section className="app-head">
        {photo ? <img src={photo} alt="" /> : <span className="app-initials" aria-hidden="true">{(a.form.name ?? "?").slice(0, 1)}</span>}
        <div>
          <h2>{a.form.name}</h2>
          <p>{l[`kind_${a.kind}`]} · {fieldText(l, "trade", a.form.trade)}</p>
          <p className="mono">{a.reg_no ?? a.worker_no}</p>
        </div>
        <div className="app-head-side">
          <Chip value={a.status} label={v(`app_${a.status}`)} />
          {a.status === "approved" && <a className="btn btn-main" href={`/print/bocw-card?id=${a.id}`} target="_blank"><CreditCard aria-hidden="true" /> {l.idCard}</a>}
          {a.status === "returned" && a.kind !== "renewal" && user.role !== "supervisor" && <Link className="btn btn-main" href={page("S44", `?id=${a.id}`)}>{l.correct}</Link>}
        </div>
      </section>
      <Progress label={l.stepsTitle} steps={steps} />
      {a.remarks && <p className="notice">{f("remarks")}: {a.remarks}</p>}

      {officer && <div className="verify"><ReviewChecks a={a} /><Decision a={a} /></div>}

      <div className="app-layout">
        <div className="app-main">
          <Sheet sections={[
            { title: l.applicationTitle, items: [
              [f("worker_no"), <span key="w" className="mono">{a.worker_no}</span>], [f("bocw_number"), a.reg_no && <span className="mono">{a.reg_no}</span>],
              ...(a.years ? [[f("years"), a.years] as [string, React.ReactNode]] : []),
              [l.regDate, a.reg_date && date(a.reg_date)], [f("bocw_valid_until"), a.valid_until && date(a.valid_until)],
            ] },
            ...SECTIONS.map(([title, keys]) => ({ title: l[title], items: keys.filter((k) => a.form[k]).map((k) => [f(k), shown(k)] as [string, React.ReactNode]) })),
            { title: l.familyTitle, items: (a.form.family ?? []).map((m: Member, i) => [`${l.member} ${i + 1}`, <>{m.name}<small>{[choiceText(l, m.relation), date(m.dob), m.aadhaar, m.nominee === "yes" ? `${l.nominee} ${m.share}%` : ""].filter(Boolean).join(" · ")}</small></>]) },
          ]} />
        </div>

        <aside className="app-side">
          {a.status === "pending" && user.role !== "supervisor" && <p className="notice">{l.waiting}</p>}

          <h2>{l.uploads}</h2>
          <ul className="upload-list">
            {a.files.map((x) => (
              <li key={x.kind}>
                <span className="upload-name">{f(`file_${x.kind}`)}</span>
                <span className="upload-state done"><CheckCircle2 aria-hidden="true" />{l.uploaded}</span>
                {user.role !== "worker" && <a className="btn btn-small" href={`/bocw-files/${a.id}/${x.kind}`} target="_blank">{l.view}</a>}
              </li>
            ))}
            {!a.files.length && <li>{t("noRecords")}</li>}
          </ul>

          <h2>{l.payments}</h2>
          {a.payments.length === 0 ? <p className="panel">{l.noPayment}</p> : a.payments.map((x) => (
            <div key={x.txn} className="receipt">
              <p className="receipt-amount">₹{x.amount}<Chip value="done" label={l.paymentDone} /></p>
              <p>{choiceText(l, x.mode)} · {time(x.at)}</p>
              <p className="mono">{x.txn}</p>
            </div>
          ))}
        </aside>
      </div>
    </>
  );
}

async function workerFacts() {
  const [{ f, v, date, name }, l] = await Promise.all([words(), bocwLabels()]);
  return { f, v, date, name, l };
}

export async function BocwRenewal({ query }: ScreenProps) {
  const q = query.q ?? "";
  const [found, due, { f, v, date, name, l }] = await Promise.all([
    q ? read<BoardWorker[]>("find_bocw_workers", { q }) : Promise.resolve([]),
    read<BoardWorker[]>("find_bocw_workers", { list: "due" }),
    workerFacts(),
  ]);
  const { t } = await words();
  const chosen = [...found, ...due].find((w) => w.id === query.person);
  const today = new Date().toISOString().slice(0, 10);
  const table = (rows: BoardWorker[], empty: string) => (rows.length === 0 ? <p className="panel">{empty}</p> : (
    <div className="table-wrap">
      <table>
        <thead><tr><th>{f("bocw_number")}</th><th>{f("name")}</th><th>{f("phone")}</th><th>{f("bocw_valid_until")}</th><th /></tr></thead>
        <tbody>
          {rows.map((w) => (
            <tr key={w.id}>
              <td className="mono">{w.bocw_number}</td><td>{name(w)}</td><td>{w.mobile ?? "—"}</td><td>{w.bocw_valid_until ? date(w.bocw_valid_until) : "—"}</td>
              <td><Link href={page("S46", `?person=${w.id}${q ? `&q=${encodeURIComponent(q)}` : ""}`)}>{l.open}</Link></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  ));
  const years = chosen ? yearsFor(chosen.dob) : [];
  return (
    <>
      <p className="muted">{l.renewalIntro}</p>
      <div className="toolbar"><SearchBox path={page("S46")} initial={q} label={t("search")} placeholder={l.searchWorker} button={t("search")} /></div>
      {chosen && (
        <section className="panel">
          <div className="card-head"><h2>{name(chosen)}</h2><Chip value={chosen.bocw_valid_until && chosen.bocw_valid_until < today ? "rejected" : "verified"} label={v(chosen.bocw_valid_until && chosen.bocw_valid_until < today ? "bocw_expired" : "bocw_registered")} /></div>
          <dl className="kv">
            <div><dt>{f("bocw_number")}</dt><dd className="mono">{chosen.bocw_number}</dd></div>
            <div><dt>{f("worker_no")}</dt><dd className="mono">{chosen.worker_no ?? "—"}</dd></div>
            <div><dt>{f("dob")}</dt><dd>{chosen.dob ? date(chosen.dob) : "—"}</dd></div>
            <div><dt>{f("bocw_valid_until")}</dt><dd>{chosen.bocw_valid_until ? date(chosen.bocw_valid_until) : "—"}</dd></div>
          </dl>
          {chosen.open_application ? <p className="notice">{l.alreadyOpen}</p>
            : !chosen.bocw_valid_until || chosen.bocw_valid_until >= today ? <p className="notice">{l.notDue}</p>
            : !years.length ? <p className="notice">{l.overAge}</p> : (
              <RenewPay labels={l} personId={chosen.id} payer={name(chosen)} years={years} yearsLabel={f("years")} />
            )}
        </section>
      )}
      {q && <><h2>{l.results}</h2>{table(found, t("noRecords"))}</>}
      <h2>{l.dueTitle}</h2>
      {table(due, l.noneDue)}
    </>
  );
}

export async function BocwRemoval({ query }: ScreenProps) {
  const q = query.q ?? "";
  const [found, old, { f, date, name, l }] = await Promise.all([
    q ? read<BoardWorker[]>("find_bocw_workers", { q }) : Promise.resolve([]),
    read<BoardWorker[]>("find_bocw_workers", { list: "over60" }),
    workerFacts(),
  ]);
  const { t } = await words();
  const list = (rows: BoardWorker[], empty: string) => (rows.length === 0 ? <p className="panel">{empty}</p> : rows.map((w) => (
    <ActionForm key={w.id} action="remove_bocw" className="panel">
      <input type="hidden" name="person_id" value={w.id} />
      <div className="card-head"><h3>{name(w)}</h3><span className="mono">{w.bocw_number}</span></div>
      <p className="muted">{f("phone")}: {w.mobile ?? "—"} · {f("dob")}: {w.dob ? date(w.dob) : "—"}{w.age != null && ` (${w.age})`} · {f("bocw_valid_until")}: {w.bocw_valid_until ? date(w.bocw_valid_until) : "—"}</p>
      <div className="form-grid"><Field name="remarks" id={`remarks-${w.id}`} label={f("remarks")} required minLength={5} maxLength={300} wide /></div>
      <button className="btn">{l.remove}</button>
    </ActionForm>
  )));
  return (
    <>
      <p className="muted">{l.removalIntro}</p>
      <div className="toolbar"><SearchBox path={page("S47")} initial={q} label={t("search")} placeholder={l.searchWorker} button={t("search")} /></div>
      {q && <><h2>{l.results}</h2>{list(found, t("noRecords"))}</>}
      <h2>{l.over60Title}</h2>
      {list(old, l.noneOver60)}
    </>
  );
}

/** The worker's own applications, with the ID card once approved. */
export async function MyBocw() {
  const [mine, l, { f, v, date }] = await Promise.all([read<Application[]>("my_bocw"), bocwLabels(), words()]);
  if (!mine.length) return null;
  return (
    <>
      <h2>{l.myTitle}</h2>
      <ul className="panel rows">
        {mine.map((a) => (
          <li key={a.id}>
            <span className="mono">{a.reg_no ?? a.worker_no}</span><span>{l[`kind_${a.kind}`]} · {date(a.created_at)}</span><Chip value={a.status} label={v(`app_${a.status}`)} />
            {a.valid_until && a.status === "approved" && <span className="muted">{f("bocw_valid_until")}: {date(a.valid_until)}</span>}
            {a.remarks && a.status !== "approved" && <span className="muted">{a.remarks}</span>}
            {a.status === "approved" && <a href={`/print/bocw-card?id=${a.id}`} target="_blank">{l.idCard}</a>}
          </li>
        ))}
      </ul>
    </>
  );
}

/** Links from a worker's record into the registration process. */
export async function BocwActions({ personId, number, expired, role, open }: { personId: string; number: string | null; expired: boolean; role: Role; open?: boolean }) {
  const l = await bocwLabels();
  if (role !== "registration" && role !== "alo") return null;
  return (
    <div className="actions">
      {number && expired ? <Link className="btn btn-main" href={page("S46", `?q=${encodeURIComponent(number)}&person=${personId}`)}>{l.renew}</Link>
        : !number && !open && <Link className="btn btn-main" href={page("S44", `?person=${personId}`)}>{l.apply}</Link>}
      <Link className="btn" href={page("S45")}>{l.allApplications}</Link>
    </div>
  );
}
