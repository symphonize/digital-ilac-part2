// The construction worker identity card, issued once the Centre supervisor has approved the registration.
import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { PrintButton } from "@/components/PrintButton";
import { read } from "@/lib/api";
import { choiceText, type FullApplication } from "@/lib/bocw-form";
import { requireUser } from "@/lib/session";
import en from "@/messages/en.json";
import te from "@/messages/te.json";
import { bocwLabels } from "@/screens/bocw";
import { Qr } from "@/screens/card";
import { words } from "@/screens/ui";

export const metadata: Metadata = { title: "BOCW identity card" };

export default async function BocwCard({ searchParams }: { searchParams: Promise<{ id?: string }> }) {
  const { id } = await searchParams;
  const user = await requireUser();
  if (!id || !["alo", "registration", "supervisor", "worker"].includes(user.role)) notFound();
  const a = await read<FullApplication | null>("get_bocw", { id });
  if (!a || a.status !== "approved" || !a.reg_no) notFound();
  const [{ f, t, date }, l] = await Promise.all([words(), bocwLabels()]);
  const form = a.form;
  const photo = a.files.find((x) => x.kind === "photo")?.content;
  const front: [string, string][] = [
    [f("name"), form.name], [f("father_name"), form.father_name ?? "—"], [f("trade"), choiceText(l, form.trade)], [f("phone"), form.phone ?? "—"],
    [f("dob"), form.dob ? date(form.dob) : "—"], [f("aadhaar"), form.aadhaar ?? "—"], [l.regDate, a.reg_date ? date(a.reg_date) : "—"], [f("bocw_valid_until"), a.valid_until ? date(a.valid_until) : "—"],
  ];
  const board = (
    <header>
      <Image src="/brand/apbocwwb-logo.png" alt="" width={40} height={40} />
      <p><strong lang="en">{en.brand.board}</strong><span lang="te">{te.brand.board}</span></p>
      <Image src="/brand/ap-govt-emblem.png" alt="" width={36} height={36} />
    </header>
  );
  return (
    <main className="sheet">
      <div className="actions no-print"><PrintButton label={t("print")} /></div>
      <div className="card-sides">
        <figure>
          <article className="ecard bocw-card" aria-label={l.idCard}>
            {board}
            <p className="ecard-title">{l.idCard}</p>
            <p className="bocw-regno">{a.reg_no}</p>
            <div className="bocw-front">
              <dl>{front.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
              {photo ? <img src={photo} alt={f("file_photo")} /> : <div className="ecard-photo" />}
            </div>
          </article>
          <figcaption className="no-print">{t("cardFront")}</figcaption>
        </figure>
        <figure>
          <article className="ecard bocw-card" aria-label={`${l.idCard}: ${t("cardBack")}`}>
            {board}
            <div className="bocw-front">
              <dl>
                <div><dt>{f("address")}</dt><dd>{[form.door, form.village, form.mandal, form.district, form.state, form.pincode].filter(Boolean).join(", ")}</dd></div>
                <div><dt>{f("worker_no")}</dt><dd>{a.worker_no}</dd></div>
              </dl>
              <Qr value={a.reg_no} label={f("bocw_number")} />
            </div>
            <p className="bocw-sign"><strong>{a.decided_by_name}</strong><span>{l.officerTitle}</span></p>
            <p className="bocw-note" lang="te">గమనిక: ప్రతి సంవత్సరం లేదా 5 సంవత్సరాలకు ఒకసారి ఏప్రిల్ 20 లోగా నూతనీకరణ చేయించుకోవాలి</p>
          </article>
          <figcaption className="no-print">{t("cardBack")}</figcaption>
        </figure>
      </div>
    </main>
  );
}
