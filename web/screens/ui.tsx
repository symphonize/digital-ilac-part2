import Link from "next/link";
import { getLocale, getTranslations } from "next-intl/server";
import { bocwState, bocwTone } from "@/lib/bocw";
import { slugFor } from "@/lib/pages";
import type { PersonRow } from "./types";

/** Text helpers for the current language, with dates shown in India time. */
export async function words() {
  const [f, v, s, locale] = await Promise.all([getTranslations("fields"), getTranslations("values"), getTranslations("ui"), getLocale()]);
  const tag = locale === "te" ? "te-IN" : "en-IN";
  return {
    f: (key: string) => f(key as never),
    v: (key: string) => v(key.replaceAll(".", "_") as never),
    t: (key: string, values?: Record<string, string | number>) => s(key as never, values as never),
    date: (value: string | null) => (value ? new Intl.DateTimeFormat(tag, { dateStyle: "medium", timeZone: "Asia/Kolkata" }).format(new Date(value)) : "—"),
    time: (value: string | null) => (value ? new Intl.DateTimeFormat(tag, { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata" }).format(new Date(value)) : "—"),
    /** A wage as rupees and a period; older entries keep the text they were typed with. */
    wage: (x: { wage: string; wage_amount: number | null; wage_period: string | null }) =>
      x.wage_amount ? `${new Intl.NumberFormat(tag, { style: "currency", currency: "INR", maximumFractionDigits: 2 }).format(x.wage_amount)} ${v(`wage_per_${x.wage_period}`)}` : x.wage,
    name: (p: { name_en: string; name_te: string | null }) => (locale === "te" && p.name_te) || p.name_en,
  };
}

const TONE: Record<string, string> = { verified: "ok", active: "ok", done: "ok", received: "info", separate: "info", review: "warn", open: "warn", draft: "warn", returned: "warn", pending: "warn", rejected: "bad", linked: "bad", submitted: "info", acknowledged: "info", decided: "info", closure_requested: "warn", closed: "ok",
  referred: "info", offered: "warn", accepted: "info", joined: "ok", declined: "bad", not_joined: "bad", enrolled: "info", attended: "info", completed: "ok", absent: "bad", awaiting_approval: "warn", authorised: "ok", sent_back: "warn", departed: "info", approved: "ok", deleted: "bad" };

export const Chip = ({ value, label }: { value: string; label: string }) => <span className={`chip chip-${TONE[value] ?? "plain"}`}>{label}</span>;

export function Field({ name, label, required, children, type = "text", wide, ...input }: React.InputHTMLAttributes<HTMLInputElement> & { name: string; label: string; wide?: boolean }) {
  const id = input.id ?? name; // several forms on one page pass their own
  return (
    <div className={wide ? "field wide" : "field"}>
      <label htmlFor={id}>{label}{required && <span aria-hidden="true" className="req"> *</span>}</label>
      {children ?? <input name={name} type={type} required={required} className="input" {...input} id={id} />}
    </div>
  );
}

export function Select({ name, label, options, required, blank, defaultValue, id = name }: { name: string; label: string; options: [string, string][]; required?: boolean; blank?: boolean; defaultValue?: string; id?: string }) {
  return (
    <Field name={name} id={id} label={label} required={required}>
      <select id={id} name={name} required={required} className="input" defaultValue={defaultValue}>
        {blank && <option value="">—</option>}
        {options.map(([value, text]) => <option key={value} value={value}>{text}</option>)}
      </select>
    </Field>
  );
}

export async function PeopleTable({ people: all, screen, empty }: { people: PersonRow[]; screen: string; empty: string }) {
  const { f, v, name, date } = await words();
  const people = all.filter((p) => p.status !== "linked"); // a record linked as the same person is shown once, under the surviving record
  if (!people.length) return <p className="panel">{empty}</p>;
  return (
    <div className="table-wrap">
      <table>
        <thead><tr><th>{f("ref")}</th><th>{f("name_en")}</th><th>{f("mobile")}</th><th>{f("occupation")}</th><th>{f("bocw_status")}</th><th>{f("status")}</th><th>{f("created_at")}</th></tr></thead>
        <tbody>
          {people.map((p) => (
            <tr key={p.id}>
              <td>{p.ref}</td>
              <td><Link href={`/${slugFor(screen)}?id=${p.id}`}>{name(p)}</Link></td>
              <td>{p.mobile ?? "—"}</td>
              <td>{p.occupation ?? "—"}</td>
              <td><Chip value={bocwTone(bocwState(p))} label={v(`bocw_${bocwState(p)}`)} />{(p.bocw_number ?? p.bocw_app?.worker_no) && <><br /><span className="muted mono">{p.bocw_number ?? p.bocw_app?.worker_no}</span></>}</td>
              <td><Chip value={p.status} label={v(p.status)} /></td>
              <td>{date(p.created_at)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
