// Printable pages for the signed-in worker: the labour e-card and the registration acknowledgement.
import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { PrintButton } from "@/components/PrintButton";
import { read } from "@/lib/api";
import { requireUser } from "@/lib/session";
import { Acknowledgement, ECard, ECardBack } from "@/screens/card";
import { La01Sheet } from "@/screens/la01-sheet";
import { type La09, La09Sheet } from "@/screens/la09-sheet";
import { type Readiness, ReadinessSheet } from "@/screens/readiness";
import { type Requisition, RequisitionSheet } from "@/screens/requisition";
import { TripSheet } from "@/screens/trip-sheet";
import type { Record360, Trip } from "@/screens/types";
import { words } from "@/screens/ui";

export const metadata: Metadata = { title: "Print" };

export default async function PrintSheet({ params, searchParams }: { params: Promise<{ sheet: string }>; searchParams: Promise<{ id?: string }> }) {
  const { sheet } = await params;
  if (sheet !== "e-card" && sheet !== "acknowledgement" && sheet !== "la-01" && sheet !== "la-09" && sheet !== "trip" && sheet !== "la-04" && sheet !== "la-06") notFound();
  const user = await requireUser();
  if (sheet === "la-04" || sheet === "la-06") {
    const { id } = await searchParams;
    const allowed = sheet === "la-04" ? ["employment", "employer", "supervisor"] : ["registration", "training", "supervisor"];
    if (!allowed.includes(user.role) || !id) redirect("/dashboard");
    const { t } = await words();
    const requisition = sheet === "la-04" ? (await read<Requisition[]>("list_requisitions")).find((x) => x.id === id) : null;
    const readiness = sheet === "la-06" ? (await read<Readiness>("list_readiness")).rows.find((x) => x.id === id) : null;
    if (!requisition && !readiness) notFound();
    return <main className="sheet"><div className="actions no-print"><PrintButton label={t("print")} /></div>{requisition ? <RequisitionSheet r={requisition} /> : <ReadinessSheet r={readiness!} centre={user.centre?.nameEn ?? ""} />}</main>;
  }
  if (sheet === "trip") {
    const { id } = await searchParams;
    if (!["training", "supervisor"].includes(user.role) || !id) redirect("/dashboard");
    const [trips, { t }] = await Promise.all([read<Trip[]>("list_trips"), words()]);
    const trip = trips.find((x) => x.id === id);
    if (!trip) notFound();
    return <main className="sheet"><div className="actions no-print"><PrintButton label={t("print")} /></div><TripSheet x={trip} centre={user.centre?.nameEn ?? ""} /></main>;
  }
  if (sheet === "la-09") {
    const { id } = await searchParams;
    if (!["counsellor", "supervisor"].includes(user.role) || !id) redirect("/dashboard");
    const [record, { t }] = await Promise.all([read<La09 | null>("la09_record", { id }), words()]);
    if (!record) notFound();
    return <main className="sheet"><div className="actions no-print"><PrintButton label={t("print")} /></div><La09Sheet r={record} /></main>;
  }
  if (sheet === "la-01") {
    const { id } = await searchParams;
    if (!["registration", "alo", "supervisor", "counsellor"].includes(user.role) || !id) redirect("/dashboard");
    const [record, { t }] = await Promise.all([read<Record360 | null>("get_person", { id }), words()]);
    if (!record) notFound();
    return <main className="sheet"><div className="actions no-print"><PrintButton label={t("print")} /></div><La01Sheet record={record} /></main>;
  }
  if (user.role !== "worker") redirect("/dashboard");
  const record = await read<Record360 | null>("get_person");
  if (!record) redirect("/dashboard");
  const { t } = await words();
  return (
    <main className="sheet">
      <div className="actions no-print"><PrintButton label={t("print")} /></div>
      {sheet === "e-card" ? (
        <div className="card-sides">
          <figure><ECard record={record} /><figcaption className="no-print">{t("cardFront")}</figcaption></figure>
          <figure><ECardBack record={record} /><figcaption className="no-print">{t("cardBack")}</figcaption></figure>
        </div>
      ) : <Acknowledgement record={record} />}
    </main>
  );
}
