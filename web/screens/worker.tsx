// The worker's home (S02) and S41 My jobs and training.
import { Briefcase, CreditCard, LifeBuoy, UserRound } from "lucide-react";
import Link from "next/link";
import { ActionForm } from "@/components/ActionForm";
import { read } from "@/lib/api";
import { slugFor } from "@/lib/pages";
import { Figures } from "./figures";
import { renewalDue } from "@/lib/bocw";
import type { Appointment, Batch, JobEvent, Offer, Record360, Referral, ServiceRequest, Trip, Vacancy } from "./types";
import { Chip, words } from "./ui";

/** The worker's offers; an open offer can be accepted or declined here. */
async function Offers({ offers }: { offers: Offer[] }) {
  const { v, t, date, wage } = await words();
  if (!offers.length) return <p className="panel">{t("noOffersYet")}</p>;
  return (
    <ul className="stack">
      {offers.map((o) => (
        <li key={o.id} className="panel">
          <div className="card-head"><h3>{o.job_role} · {o.employer}</h3><Chip value={o.status} label={v(`offer_${o.status}`)} /></div>
          <p>{wage(o)} · {o.location} <span className="mono muted">{o.ref}</span></p>
          {o.accepted_at && <p className="muted">{t("acceptedOn", { date: date(o.accepted_at) })}</p>}
          {o.joined_on && <p className="muted">{t(o.status === "joined" ? "joinedOn" : "joiningOn", { date: date(o.joined_on) })}</p>}
          {o.status === "offered" && (
            <ActionForm action="respond_offer" className="step">
              <input type="hidden" name="offer_id" value={o.id} />
              <p className="muted">{t("yourChoice")}</p>
              <div className="buttons">
                <button className="btn btn-main" name="answer" value="accepted">{t("accept")}</button>
                <button className="btn" name="answer" value="declined">{t("decline")}</button>
              </div>
            </ActionForm>
          )}
        </li>
      ))}
    </ul>
  );
}

export async function MyJobs() {
  const [offers, vacancies, events, batches, trips, { v, t, date, wage }] = await Promise.all([
    read<Offer[]>("list_offers"), read<Vacancy[]>("list_vacancies"), read<JobEvent[]>("list_events"), read<Batch[]>("list_batches"), read<Trip[]>("list_trips"), words()]);
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(new Date());
  const notices = vacancies.filter((x) => x.status === "open");
  const melas = events.filter((e) => e.held_on >= today);
  return (
    <>
      <h2>{t("myOffers")}</h2>
      <Offers offers={offers} />
      <h2>{t("jobNotices")}</h2>
      {notices.length === 0 ? <p className="panel">{t("noVacancies")}</p> : <ul className="panel rows">{notices.map((x) => <li key={x.id}><span><strong>{x.job_role}</strong> · {x.employer}</span><span>{wage(x)} · {x.location}</span>{x.skills && <span className="muted">{x.skills}</span>}</li>)}</ul>}
      {melas.length > 0 && (
        <>
          <h2>{t("upcomingMelas")}</h2>
          <ul className="panel rows">{melas.map((e) => <li key={e.id}><span>{e.name}</span><span>{date(e.held_on)} · {e.venue}</span>{e.registrations[0] && <Chip value="active" label={t("token", { n: e.registrations[0].token })} />}</li>)}</ul>
        </>
      )}
      <h2>{t("myTraining")}</h2>
      <p className="muted">{t("voluntaryNote")}</p>
      {batches.length === 0 && <p className="panel">{t("noBatches")}</p>}
      <ul className="stack">
        {batches.map((b) => {
          const mine = b.enrolments[0]; // a worker is given only their own enrolment
          const joined = mine && mine.status !== "withdrawn";
          return (
            <li key={b.id} className="panel">
              <div className="card-head"><h3>{b.title}</h3>{mine && <Chip value={mine.status} label={v(`att_${mine.status}`)} />}</div>
              <p>{b.provider} · {date(b.starts_on)}{b.worksite && ` · ${b.worksite}`}</p>
              {!joined && (
                <ActionForm action="enrol" className="step">
                  <input type="hidden" name="batch_id" value={b.id} />
                  <div className="checks"><label><input type="checkbox" name="consent" value="true" /> {t("iAgreeTraining")}</label></div>
                  <button className="btn btn-main">{t("joinTraining")}</button>
                </ActionForm>
              )}
              {(mine?.status === "enrolled" || mine?.status === "absent") && (
                <ActionForm action="set_attendance" className="step">
                  <input type="hidden" name="enrolment_id" value={mine.id} />
                  <button className="btn" name="status" value="withdrawn">{t("leaveTraining")}</button>
                </ActionForm>
              )}
            </li>
          );
        })}
      </ul>
      {trips.length > 0 && (
        <>
          <h2>{t("myTrips")}</h2>
          <ul className="panel rows">{trips.map((x) => <li key={x.id}><span className="mono">{x.ref}</span><span>{x.purpose} · {date(x.trip_date)} · {x.vehicle_number}</span><Chip value={x.status} label={v(`trip_${x.status}`)} /></li>)}</ul>
        </>
      )}
    </>
  );
}

export async function WorkerHome() {
  const [record, requests, referrals, offers, batches, { f, v, t, date, name }] = await Promise.all([
    read<Record360 | null>("get_person"), read<ServiceRequest[]>("list_requests"), read<Referral[]>("list_referrals"), read<Offer[]>("list_offers"), read<Batch[]>("list_batches"), words()]);
  if (!record) return <p className="panel">{t("noOwnRecord")}</p>;
  const p = record.person;
  const waiting = offers.filter((o) => o.status === "offered");
  const trainings = batches.filter((b) => b.enrolments[0] && b.enrolments[0].status !== "withdrawn");
  const actions = record.plan.filter((i) => i.status === "open");
  return (
    <>
      <section className="panel hero">
        <span className="hero-mark" aria-hidden="true">{p.name_en.split(/\s+/).slice(-2).map((w) => w[0]).join("")}</span>
        <div className="hero-who">
          <h1>{name(p)}</h1>
          <p className="muted"><span className="mono">{p.ref}</span> · {p.occupation ?? "—"} · {record.centre ? name(record.centre) : "—"}</p>
          <Chip value={p.status} label={v(p.status)} />
        </div>
        <div className="actions">
          <Link className="btn" href={`/${slugFor("S39")}`}><UserRound aria-hidden="true" />{t("viewProfile")}</Link>
          <Link className="btn" href={`/${slugFor("S41")}`}><Briefcase aria-hidden="true" />{t("jobsAndTraining")}</Link>
          <Link className="btn" href={`/${slugFor("S40")}`}><LifeBuoy aria-hidden="true" />{t("askHelpShort")}</Link>
          <a className="btn btn-main" href="/print/e-card" target="_blank"><CreditCard aria-hidden="true" />{t("printCard")}</a>
        </div>
      </section>
      <Figures items={[[t("awaitingYourAnswer"), waiting.length, true], [t("myTraining"), trainings.length], [t("openReferrals"), referrals.filter((r) => r.status !== "closed").length], [t("myRequests"), requests.length], [t("documentsPending"), record.documents.filter((d) => d.status === "pending").length, true]]} hrefs={[`/${slugFor("S41")}`, `/${slugFor("S41")}`, `/${slugFor("S40")}`, `/${slugFor("S40")}`, `/${slugFor("S39")}`]} />
      {waiting.length > 0 && (<><h2>{t("awaitingYourAnswer")}</h2><Offers offers={waiting} /></>)}
      <div className="split">
        <section className="panel">
          <div className="card-head"><h2>{t("myReferrals")}</h2></div>
          {referrals.length === 0 ? <p className="muted">{t("noRecords")}</p> : <ul className="rows">{referrals.map((r) => <li key={r.id}><span>{r.scheme}<br /><span className="muted">{v(`dept_${r.department}`)} · {r.ref}</span></span><Chip value={r.status} label={v(`ref_${r.status}`)} /><span className="muted">{t("dueOn", { date: date(r.due_at) })}</span></li>)}</ul>}
        </section>
        <section className="panel">
          <div className="card-head"><h2>{t("myTraining")}</h2></div>
          {trainings.length === 0 ? <p className="muted">{t("noTrainingYet")}</p> : <ul className="rows">{trainings.map((b) => <li key={b.id}><span>{b.title}<br /><span className="muted">{date(b.starts_on)}</span></span><Chip value={b.enrolments[0].status} label={v(`att_${b.enrolments[0].status}`)} /></li>)}</ul>}
        </section>
      </div>
      <h2>{t("plan")}</h2>
      {actions.length === 0 ? <p className="panel">{t("noPlan")}</p> : <ul className="panel rows">{actions.map((i) => <li key={i.id}><span>{i.goal}</span><span>{i.action}</span><span className="muted">{f("follow_up")}: {date(i.follow_up)}</span></li>)}</ul>}
    </>
  );
}

export async function MyAppointments() {
  const [appointments, record, offers, batches, { v, t, date, time }] = await Promise.all([
    read<Appointment[]>("my_appointments"), read<Record360 | null>("get_person"), read<Offer[]>("list_offers"), read<Batch[]>("list_batches"), words()]);
  const done = batches.filter((b) => b.enrolments[0]?.status === "completed");
  const upcoming = appointments.filter((a) => a.status === "scheduled");
  const notices: [string, string, string][] = [];
  if (record && renewalDue(record.person)) notices.push(["S39", t("noticeRenewal", { date: date(record.person.bocw_valid_until) }), t("viewProfile")]);
  for (const o of offers.filter((x) => x.status === "offered")) notices.push(["S41", t("noticeOffer", { role: o.job_role, employer: o.employer }), t("jobsAndTraining")]);
  for (const a of upcoming) notices.push(["S42", t("noticeAppointment", { time: time(a.starts_at), venue: a.venue }), t("appointments")]);
  return (
    <>
      <h2>{t("notices")}</h2>
      {notices.length === 0 ? <p className="panel">{t("noNotices")}</p> : <ul className="panel rows">{notices.map(([screen, text, label]) => <li key={text}><span>{text}</span><Link href={`/${slugFor(screen)}`}>{label}</Link></li>)}</ul>}
      <h2>{t("appointments")}</h2>
      {appointments.length === 0 ? <p className="panel">{t("noAppointments")}</p> : (
        <ul className="panel rows">{appointments.map((a) => <li key={a.id}><span>{v(`apptkind_${a.kind}`)}</span><span>{time(a.starts_at)} · {a.venue}</span><Chip value={a.status === "scheduled" ? "pending" : a.status === "attended" ? "verified" : "rejected"} label={v(`appt_${a.status}`)} /></li>)}</ul>
      )}
      <h2>{t("certificates")}</h2>
      <p className="muted">{t("certificateHelp")}</p>
      {done.length === 0 ? <p className="panel">{t("noCertificates")}</p> : <ul className="panel rows">{done.map((b) => <li key={b.id}><span>{b.title}</span><span>{b.provider} · {date(b.starts_on)}</span><Chip value="verified" label={v("att_completed")} /></li>)}</ul>}
    </>
  );
}
