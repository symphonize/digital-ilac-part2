// Printable pages for the signed-in worker: the labour e-card and the registration acknowledgement.
import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { PrintButton } from "@/components/PrintButton";
import { read } from "@/lib/api";
import { requireUser } from "@/lib/session";
import { ECard, ECardBack, Qr } from "@/screens/card";
import type { Record360 } from "@/screens/types";
import { words } from "@/screens/ui";

export const metadata: Metadata = { title: "Print" };

export default async function PrintSheet({ params }: { params: Promise<{ sheet: string }> }) {
  const { sheet } = await params;
  if (sheet !== "e-card" && sheet !== "acknowledgement") notFound();
  const user = await requireUser();
  if (user.role !== "worker") redirect("/dashboard");
  const record = await read<Record360 | null>("get_person");
  if (!record) redirect("/dashboard");
  const { f, v, t, date, name } = await words();
  const p = record.person;
  return (
    <main className="sheet">
      <div className="actions no-print"><PrintButton label={t("print")} /></div>
      {sheet === "e-card" ? (
        <div className="card-sides">
          <figure><ECard record={record} /><figcaption className="no-print">{t("cardFront")}</figcaption></figure>
          <figure><ECardBack record={record} /><figcaption className="no-print">{t("cardBack")}</figcaption></figure>
        </div>
      ) : (
        <section className="panel">
          <h1>{t("ackTitle")}</h1>
          <p>{t("ackText")}</p>
          <dl className="kv">
            {([["ref", p.ref], ["name_en", p.name_en], ["centre", record.centre ? name(record.centre) : "—"], ["created_at", date(p.created_at)], ["status", v(p.status)]] as const)
              .map(([key, value]) => <div key={key}><dt>{f(key)}</dt><dd>{value}</dd></div>)}
          </dl>
          <Qr value={p.ref} label={t("myQr")} />
        </section>
      )}
    </main>
  );
}
