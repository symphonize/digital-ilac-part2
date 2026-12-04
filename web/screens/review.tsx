// The Centre supervisor's checks and decision on a waiting registration.
import { AlertTriangle, CheckCircle2 } from "lucide-react";
import Link from "next/link";
import { ActionForm } from "@/components/ActionForm";
import { DecisionChoice } from "@/components/DecisionChoice";
import { read } from "@/lib/api";
import type { FullApplication, Member } from "@/lib/bocw-form";
import { slugFor } from "@/lib/pages";
import { bocwLabels } from "./bocw";
import { Compare } from "./registration";
import type { DuplicateCase, DuplicateNotes, Record360 } from "./types";
import { words } from "./ui";

/** What can be checked from the record itself, so the supervisor sees at a glance what needs a closer look. */
export async function ReviewChecks({ a }: { a: FullApplication }) {
  const [l, record] = await Promise.all([bocwLabels(), read<Record360 | null>("get_person", { id: a.person_id })]);
  const age = a.form.dob ? Math.floor((Date.now() - new Date(a.form.dob).getTime()) / (365.2425 * 86_400_000)) : null;
  const need = a.kind === "legacy" ? ["photo", "signature", "declaration", "old_card"] : ["photo", "signature", "declaration"];
  const share = (a.form.family ?? []).filter((m: Member) => m.nominee === "yes").reduce((sum: number, m: Member) => sum + Number(m.share || 0), 0);
  const duplicates = record?.open_cases ?? 0;
  const checks: [ok: boolean, title: string, note: string][] = [
    ...(a.kind === "new" ? [[age !== null && age >= 18 && age < 60, l.checkAge, age === null ? "—" : l.checkAgeNote.replace("{n}", String(age))] as [boolean, string, string]] : []),
    [need.every((k) => a.files.some((x) => x.kind === k)), l.checkUploads, `${a.files.length} / ${need.length}`],
    [share === 100, l.checkNominee, `${share}%`],
    [a.kind === "legacy" || a.payments.length > 0, l.checkFee, a.payments[0] ? `₹${a.payments[0].amount}` : l.noPayment],
    [duplicates === 0, l.checkDuplicate, duplicates ? l.checkDuplicateOpen : l.checkDuplicateNone],
  ];
  const alike = duplicates ? await Promise.all([read<DuplicateCase[]>("list_duplicates"), read<DuplicateNotes>("list_duplicate_notes"), words()]) : null;
  return (
    <section className="panel checks-panel">
      <h2>{l.checksTitle}</h2>
      <ul>
        {checks.map(([ok, title, note]) => (
          <li key={title} className={ok ? "ok" : "warn"}>
            {ok ? <CheckCircle2 aria-hidden="true" /> : <AlertTriangle aria-hidden="true" />}<span><strong>{title}</strong><span>{note}</span></span>
          </li>
        ))}
      </ul>
      {alike?.[0].filter((c) => c.new.id === a.person_id && c.status === "open").map((c) => (
        <div key={c.id}>
          <Compare a={c.new} b={c.existing} />
          {alike[1].reasons[String(c.id)] && <p className="notice">{alike[2].t("officerReason")} {alike[1].reasons[String(c.id)]}</p>}
        </div>
      ))}
      {duplicates > 0 && <p><Link className="btn btn-small" href={`/${slugFor("S14")}`}>{l.openDuplicateReview}</Link></p>}
    </section>
  );
}

export async function Decision({ a }: { a: FullApplication }) {
  const [l, { f }] = await Promise.all([bocwLabels(), words()]);
  return (
    <ActionForm action="decide_bocw" className="decision">
      <input type="hidden" name="application_id" value={a.id} />
      <DecisionChoice labels={l} name={a.form.name ?? ""} remarks={f("remarks")} />
    </ActionForm>
  );
}
