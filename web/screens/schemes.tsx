// S43 welfare schemes: what the Board offers, and which of them the worker and each family member can receive.
import Link from "next/link";
import { redirect } from "next/navigation";
import { read } from "@/lib/api";
import { slugFor } from "@/lib/pages";
import { eligibility, registrationStep, SCHEME_KEYS } from "@/lib/schemes";
import { bocwState, bocwTone } from "@/lib/bocw";
import { Finder } from "./finder";
import type { PersonRow, Record360, ScreenProps } from "./types";
import { Chip, words } from "./ui";

export async function Schemes({ user, query }: ScreenProps) {
  const { v, t, date } = await words();
  const worker = user.role === "worker";
  const q = (query.q ?? "").trim();
  const [people, record] = await Promise.all([
    worker ? [] : read<PersonRow[]>("list_persons", { q, sort: "name" }),
    worker || query.id ? read<Record360 | null>("get_person", worker ? {} : { id: query.id }) : null,
  ]);
  if (!worker && !query.id && q && query.open && people.length === 1) redirect(`/${slugFor("S43")}?id=${people[0].id}`);
  if (!worker && !record) return <Finder screen="S43" q={q} people={people} open={false} />;
  if (!record) return <p className="panel">{t("noRecords")}</p>;
  const p = record.person;
  const state = bocwState(p);
  const outcomes = eligibility(p, record.members);
  const step = registrationStep(p);
  const requests = worker ? `/${slugFor("S40")}` : "";
  return (
    <>
      {!worker && <Finder screen="S43" q={q} people={people} open />}
      <section className="panel">
        <div className="card-head"><h2>{p.name_en} <span className="mono muted">{p.ref}</span></h2><Chip value={bocwTone(state)} label={v(`bocw_${state}`)} /></div>
        <p>{p.bocw_number ? <span className="mono">{p.bocw_number}</span> : t("noBocwNumber")}{p.bocw_valid_until && ` · ${t("validUntil", { date: date(p.bocw_valid_until) })}`}</p>
        <p className="muted">{t("schemesIntro")}</p>
        {step && <p className="notice" role="status">{t(`schemeStep_${step}`)}</p>}
      </section>
      <ul className="stack schemes">
        {SCHEME_KEYS.map((key) => {
          const o = outcomes.find((x) => x.key === key)!;
          return (
            <li key={key} className="panel">
              <div className="card-head"><h3>{t(`scheme_${key}_name`)}</h3><Chip value={o.status === "eligible" ? "verified" : "pending"} label={t(o.status === "eligible" ? "eligible" : "notEligible")} /></div>
              <p>{t(`scheme_${key}_benefit`)}</p>
              <p className="muted">{t("whoCanGet")}: {t(`scheme_${key}_who`)}</p>
              {o.status === "eligible" ? (
                <ul className="rows">
                  {o.who.map((w) => (
                    <li key={w.id ?? "self"}>
                      <span><strong>{w.name}</strong> {w.relation && <span className="muted">· {v(w.relation)}</span>}</span>
                      {worker && <Link className="btn btn-small" href={`${requests}?scheme=${key}${w.id ? `&member=${w.id}` : ""}`}>{t("requestService")}</Link>}
                    </li>
                  ))}
                </ul>
              ) : o.reason && <p className="muted">{t(o.reason)}</p>}
            </li>
          );
        })}
      </ul>
      <p className="muted">{t("schemesNote")}</p>
    </>
  );
}
