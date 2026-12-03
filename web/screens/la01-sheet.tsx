// The printable LA-01, in English and Telugu.
import en from "@/messages/en.json";
import te from "@/messages/te.json";
import type { La01Signature, Record360 } from "./types";

const LA01_KEYS = ["preferred_language", "service_needs", "assistance", "notice_ref", "notice_date", "lawful_basis", "missing", "next_action", "review_date", "acknowledged_by", "relationship"] as const;
const day = (x?: string | null) => (x ? new Intl.DateTimeFormat("en-IN", { day: "2-digit", month: "short", year: "numeric", timeZone: "Asia/Kolkata" }).format(new Date(x)) : "—");
const both = (a: string, b: string) => (a === b ? a : `${a} / ${b}`);

export function La01Sheet({ record }: { record: Record360 }) {
  const p = record.person;
  const form = p.la01 ?? {};
  const l = (k: keyof typeof en.la01) => both(en.la01[k], te.la01[k]);
  const f = (k: keyof typeof en.fields) => both(en.fields[k], (te.fields as Record<string, string>)[k]);
  const value = (k: (typeof LA01_KEYS)[number]) => {
    const x = form[k];
    if (!x) return "—";
    if (k === "preferred_language") return x === "te" ? "తెలుగు" : "English";
    return k === "notice_date" || k === "review_date" ? day(x) : x;
  };
  const sign = (title: string, s?: La01Signature) => (
    <div>
      <strong>{title}</strong>
      <p>{l("signName")}: {s?.name ?? ""}</p>
      <p>{l("signRole")}: {s?.role ? both((en.roles as Record<string, { name: string }>)[s.role].name, (te.roles as Record<string, { name: string }>)[s.role].name) : ""}</p>
      <p>{l("signDate")}: {s ? day(s.at) : ""}</p>
      <p>{l("signature")}: ______________</p>
    </div>
  );
  const rows: [string, string][] = [
    [l("centre"), record.centre ? both(record.centre.name_en, record.centre.name_te) : p.centre_code], [l("registrationDate"), day(p.created_at)],
    [l("workerId"), p.ref], [l("status"), both((en.values as Record<string, string>)[p.status], (te.values as Record<string, string>)[p.status])],
    [f("name_en"), p.name_en], [f("dob"), day(p.dob)], [f("mobile"), p.mobile ?? "—"], [f("address"), p.address ?? "—"], [f("occupation"), p.occupation ?? "—"],
    ...(record.bocw_app ? [[l("bocwApplication"), record.bocw_app.worker_no] as [string, string]] : []),
    ...LA01_KEYS.filter((k) => form[k]).map((k) => [l(k), value(k)] as [string, string]),
  ];
  return (
    <article className="la01">
      <header><strong>APBOCWWB · LA-01</strong><h1>{l("title")}</h1></header>
      <table><tbody>{rows.map(([k, x]) => <tr key={k}><th scope="row">{k}</th><td>{x}</td></tr>)}</tbody></table>
      <table>
        <thead><tr><th>{l("serial")}</th><th>{l("member")}</th><th>{f("relation")}</th><th>{f("service_requested")}</th><th>{f("next_action")}</th></tr></thead>
        <tbody>
          {record.members.map((m, i) => (
            <tr key={m.id}><td>{i + 1}</td><td>{m.name}<br />{m.ref}</td><td>{both((en.values as Record<string, string>)[m.relation], (te.values as Record<string, string>)[m.relation])}</td><td>{m.service_requested ?? ""}</td><td>{m.next_action ?? ""}</td></tr>
          ))}
          {record.members.length === 0 && <tr><td colSpan={5}>—</td></tr>}
        </tbody>
      </table>
      <p>{l("instructions")}</p>
      <div className="signs">{sign(l("preparedBy"), form.prepared)}{sign(l("verifiedBy"), form.verified)}<div><strong>{l("acknowledged_by")}</strong><p>{form.acknowledged_by ?? ""}</p><p>{l("relationship")}: {form.relationship ?? ""}</p><p>{l("signature")}: ______________</p></div></div>
    </article>
  );
}
