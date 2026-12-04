// DEM-04: S25 voluntary training, S26 trip authorisation, S27 trip reconciliation, and trip approval on S15.
import { ActionForm } from "@/components/ActionForm";
import { ReturnChoice } from "@/components/ReturnChoice";
import { PassengerPick } from "@/components/PassengerPick";
import Link from "next/link";
import { RecordPicker } from "@/components/RecordPicker";
import { read } from "@/lib/api";
import { slugFor } from "@/lib/pages";
import { Figures } from "./figures";
import { Printer } from "lucide-react";
import type { Batch, Candidate, ConfigVersion, ScreenProps, Trip, Vacancy, Worksite } from "./types";
import { Chip, Field, Select, words } from "./ui";

const today = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(new Date());
const active = (b: Batch) => b.enrolments.filter((e) => e.status !== "withdrawn");
const boarded = (x: Trip) => x.passengers.filter((p) => p.outward === "boarded");
const NEXT: Record<string, string[]> = { enrolled: ["attended", "absent", "withdrawn"], attended: ["completed", "absent"], absent: ["attended", "withdrawn"], completed: [], withdrawn: [] };

async function TripFacts({ trip }: { trip: Trip }) {
  const { f, v, t, date } = await words();
  const { time } = await words();
  const rows: [string, React.ReactNode][] = [
    [t("batch"), trip.batch], [f("purpose"), trip.purpose], [f("trip_date"), date(trip.trip_date)],
    [f("destination"), trip.destination], [f("route"), trip.route], [f("stops"), trip.stops],
    [f("planned_departure"), trip.planned_departure && time(trip.planned_departure)], [f("planned_return"), trip.planned_return && time(trip.planned_return)],
    [t("actualDeparture"), trip.departed_at && time(trip.departed_at)], [t("actualArrival"), trip.arrived_at && `${time(trip.arrived_at)} · ${trip.received_by}`], [t("actualReturn"), trip.completed_at && time(trip.completed_at)],
    [f("receiving_officer"), trip.receiving_officer], [f("driver_contact"), trip.driver_contact], [f("escort_contact"), trip.escort_contact],
    [f("readiness_ref"), trip.readiness_ref], [f("briefing"), trip.briefing], [f("emergency_contact"), trip.emergency_contact], [t("returnVerifiedBy"), trip.verified_by],
    [f("vehicle_number"), `${trip.vehicle_number} · ${t("seatsUsed", { used: trip.passengers.length, total: trip.seats })}`],
    [t("odometerOut"), trip.odometer_out != null && `${trip.odometer_out} km`], [t("odometerIn"), trip.odometer_in != null && `${trip.odometer_in} km`],
    [t("distanceTravelled"), trip.odometer_out != null && trip.odometer_in != null && `${trip.odometer_in - trip.odometer_out} km`],
    [f("driver_name"), trip.driver_name], [f("licence_until"), date(trip.licence_until)], [f("fitness_until"), date(trip.fitness_until)],
    [f("escort_name"), trip.escort_name], [t("rules"), `${v("rules_trip")}, ${t("version")} ${trip.config_version}`],
    [t("decision"), trip.decided_by_name ? `${trip.decided_by_name}: ${trip.decision_reason}` : trip.decision_reason],
  ];
  return (
    <>
      <div className="card-head"><h2>{trip.ref}</h2><span className="head-side-row"><a className="btn btn-small" href={`/print/trip?id=${trip.id}`} target="_blank"><Printer aria-hidden="true" />{t("printStatement")}</a><Chip value={trip.status} label={v(`trip_${trip.status}`)} /></span></div>
      {trip.passengers.some((p) => p.back === "not_returned") && <p className="notice notice-error" role="alert">{t("openException")}</p>}
      <dl className="kv">{rows.filter(([, value]) => value).map(([key, value]) => <div key={key}><dt>{key}</dt><dd>{value}</dd></div>)}</dl>
    </>
  );
}

async function Manifest({ trip }: { trip: Trip }) {
  const { f, v, t } = await words();
  return (
    <div className="table-wrap">
      <table>
        <thead><tr><th>{t("serial")}</th><th>{f("worker_ref")}</th><th>{t("boardingHandover")}</th><th>{t("returnOrAlternative")}</th><th>{t("ackException")}</th></tr></thead>
        <tbody>{trip.passengers.map((p, i) => (
          <tr key={p.person_id}>
            <td>{i + 1}</td>
            <td>{p.person_name}<br /><span className="muted mono">{p.person_ref}</span></td>
            <td>{v(`out_${p.outward}`)}{p.handed_over && <><br /><span className="muted">{t("handedOver")}</span></>}</td>
            <td>{v(`back_${p.back}`)}</td>
            <td>{p.ack_ref && <span className="mono">{p.ack_ref} </span>}{p.back_note ?? (p.ack_ref ? "" : "—")}</td>
          </tr>
        ))}</tbody>
      </table>
    </div>
  );
}

/** On the supervisor's approvals page. */
export async function TripApprovals({ trips }: { trips: Trip[] }) {
  const { t } = await words();
  if (!trips.length) return null;
  return (
    <>
      <h2>{t("tripsToApprove")}</h2>
      <ul className="stack">
        {trips.map((x) => (
          <li key={x.id} className="panel">
            <TripFacts trip={x} />
            <Manifest trip={x} />
            <ActionForm action="decide_trip" className="step">
              <input type="hidden" name="trip_id" value={x.id} />
              <div className="form-grid"><Field name="reason" id={`why-${x.id}`} label={t("reason")} required minLength={5} maxLength={300} wide /></div>
              <div className="buttons">
                <button className="btn btn-main" name="decision" value="authorised">{t("authorise")}</button>
                <button className="btn" name="decision" value="sent_back">{t("returnDraft")}</button>
              </div>
            </ActionForm>
          </li>
        ))}
      </ul>
    </>
  );
}

export async function Training({ query }: ScreenProps) {
  const [batches, candidates, sites, vacancies, { f, v, t, date, name }] = await Promise.all([
    read<Batch[]>("list_batches"), read<Candidate[]>("list_candidates"), read<Worksite[]>("list_worksites"), read<Vacancy[]>("list_vacancies"), words()]);
  const batch = batches.find((b) => b.id === query.id) ?? batches[0];
  const enrolled = new Set(batch ? active(batch).map((e) => e.person_id) : []);
  return (
    <>
      <p className="notice">{t("voluntaryNote")}</p>
      {batch ? (
        <>
          <RecordPicker path={`/${slugFor("S25")}`} selected={batch.id} label={t("batch")} blank={t("chooseBatch")} options={batches.map((b) => ({ id: b.id, text: `${b.ref} · ${b.title} · ${date(b.starts_on)}` }))} />
          <p className="muted">{batch.provider} · {date(batch.starts_on)}{batch.worksite && ` · ${batch.worksite}`} · {t("places", { used: active(batch).length, total: batch.capacity })}</p>
          {batch.enrolments.length === 0 ? <p className="panel">{t("noEnrolments")}</p> : (
            <div className="table-wrap">
              <table>
                <thead><tr><th>{f("worker_ref")}</th><th>{t("consent")}</th><th>{f("status")}</th><th>{t("recordAttendance")}</th></tr></thead>
                <tbody>
                  {batch.enrolments.map((e) => (
                    <tr key={e.id}>
                      <td>{e.person_name}<br /><span className="muted mono">{e.person_ref}</span></td>
                      <td>{v(`consentby_${e.consent_by}`)}</td>
                      <td><Chip value={e.status} label={v(`att_${e.status}`)} /></td>
                      <td>
                        {NEXT[e.status].length === 0 ? "—" : (
                          <ActionForm key={e.status} action="set_attendance" className="inline">
                            <input type="hidden" name="enrolment_id" value={e.id} />
                            <div className="buttons">{NEXT[e.status].map((s) => <button key={s} className="btn btn-small" name="status" value={s}>{v(`att_${s}`)}</button>)}</div>
                          </ActionForm>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <ActionForm action="enrol" className="panel" key={`enrol-${batch.id}`} reset>
            <div className="card-head"><h2>{t("enrolWorker")}</h2></div>
            <input type="hidden" name="batch_id" value={batch.id} />
            <div className="form-grid"><Select name="person_id" label={f("worker_ref")} required blank options={candidates.filter((c) => !enrolled.has(c.id)).map((c) => [c.id, `${name(c)} · ${c.ref}`])} /></div>
            <div className="checks"><label><input type="checkbox" name="consent" value="true" /> {t("consentTraining")}</label></div>
            <button className="btn btn-main">{t("enrolWorker")}</button>
          </ActionForm>
        </>
      ) : <p className="panel">{t("noBatches")}</p>}
      <ActionForm action="add_batch" className="panel" reset>
        <div className="card-head"><h2>{t("addBatch")}</h2></div>
        <div className="form-grid">
          <Field name="title" label={f("title")} required minLength={3} maxLength={150} />
          <Field name="provider" label={f("provider")} required minLength={2} maxLength={150} />
          <Field name="starts_on" label={f("starts_on")} type="date" required min={today()} />
          <Field name="capacity" label={f("capacity")} type="number" required min={1} max={1000} />
          <Select name="worksite_id" label={t("siteName")} blank options={sites.map((s) => [s.id, `${s.name} · ${s.ref}`])} />
          <Select name="vacancy_id" label={t("linkedDemand")} blank options={vacancies.filter((x) => x.status === "open").map((x) => [x.id, `${x.job_role} · ${x.employer}`])} />
        </div>
        <button className="btn btn-main">{t("addBatch")}</button>
      </ActionForm>
    </>
  );
}

export async function TripAuthorisation({ query }: ScreenProps) {
  const sites = await read<Worksite[]>("list_worksites");
  const [batches, trips, config, candidates, { f, t, date, name }] = await Promise.all([read<Batch[]>("list_batches"), read<Trip[]>("list_trips"), read<ConfigVersion[]>("list_config"), read<Candidate[]>("list_candidates"), words()]);
  const rule = config.find((c) => c.key === "trip" && c.status === "active")!;
  const usable = batches.filter((b) => active(b).length > 0);
  const batch = usable.find((b) => b.id === query.id) ?? usable[0];
  return (
    <>
      <p className="notice">{t(rule.value.approval_required ? "tripApprovalOn" : "tripApprovalOff")} · {t(rule.value.escort_required ? "tripEscortOn" : "tripEscortOff")} ({t("version")} {rule.version})</p>
      {batch ? (
        <>
          <RecordPicker path={`/${slugFor("S26")}`} selected={batch.id} label={t("batch")} blank={t("chooseBatch")} options={usable.map((b) => ({ id: b.id, text: `${b.ref} · ${b.title} · ${date(b.starts_on)}` }))} />
          <ActionForm action="create_trip" className="panel" key={`trip-${batch.id}-${trips.length}`}>
            <div className="card-head"><h2>{t("newTrip")}</h2></div>
            <input type="hidden" name="batch_id" value={batch.id} />
            <h3>{t("journeyTitle")}</h3>
            <div className="form-grid">
              <Field name="purpose" label={f("purpose")} required minLength={5} maxLength={200} wide />
              <Field name="trip_date" label={f("trip_date")} type="date" required min={today()} defaultValue={today()} />
              <Field name="destination" label={f("destination")} required maxLength={200} list="destinations" autoComplete="off" />
              <Field name="route" label={f("route")} required maxLength={300} />
              <Field name="stops" label={f("stops")} maxLength={300} />
              <Field name="planned_departure" label={f("planned_departure")} type="datetime-local" required min={`${today()}T00:00`} />
              <Field name="planned_return" label={f("planned_return")} type="datetime-local" required min={`${today()}T00:00`} />
            </div>
            <datalist id="destinations">{sites.map((x) => <option key={x.id} value={`${x.name}, ${x.address}`} />)}</datalist>
            <h3>{t("vehicleTitle")}</h3>
            <div className="form-grid">
              <Field name="vehicle_number" label={f("vehicle_number")} required minLength={4} maxLength={20} />
              <Field name="seats" label={f("seats")} type="number" required min={1} max={80} />
              <Field name="fitness_until" label={f("fitness_until")} type="date" required />
              <Field name="driver_name" label={f("driver_name")} required minLength={2} maxLength={120} />
              <Field name="driver_contact" label={f("driver_contact")} required inputMode="numeric" pattern="[6-9][0-9]{9}" maxLength={10} />
              <Field name="licence_until" label={f("licence_until")} type="date" required />
              <Field name="escort_name" label={f("escort_name")} required={rule.value.escort_required} maxLength={120} />
              <Field name="escort_contact" label={f("escort_contact")} required={rule.value.escort_required} inputMode="numeric" pattern="[6-9][0-9]{9}" maxLength={10} />
            </div>
            <h3>{t("safetyTitle")}</h3>
            <div className="form-grid">
              <Field name="receiving_officer" label={f("receiving_officer")} required maxLength={120} />
              <Field name="readiness_ref" label={f("readiness_ref")} required maxLength={80} />
              <Field name="emergency_contact" label={f("emergency_contact")} required maxLength={120} />
              <Field name="briefing" label={f("briefing")} required maxLength={500} wide />
            </div>
            <PassengerPick name="passengers" label={t("passengers")} placeholder={t("passengerSearch")} none={t("noMatch")} remove={t("removePassenger")} count={t("passengerCount")}
              options={candidates.map((c) => ({ id: c.id, name: name(c), ref: c.ref, extra: c.occupation ?? undefined }))} initial={active(batch).map((e) => e.person_id)} />
            <button className="btn btn-main">{t(rule.value.approval_required ? "sendForApproval" : "authoriseTrip")}</button>
          </ActionForm>
        </>
      ) : <p className="panel">{t("noBatchWorkers")}</p>}
      <h2>{t("trips")}</h2>
      {trips.length === 0 && <p className="panel">{t("noTrips")}</p>}
      <ul className="stack">
        {trips.map((x) => (
          <li key={x.id} className="panel">
            <TripFacts trip={x} />
            <details><summary className="link-button">{t("passengers")} ({x.passengers.length})</summary><Manifest trip={x} /></details>
            {["awaiting_approval", "authorised", "sent_back"].includes(x.status) && (
              <details>
                <summary className="link-button">{t("substitute")}</summary>
                <ActionForm action="substitute_passenger" className="step" key={x.passengers.map((p) => p.person_id).join()}>
                  <input type="hidden" name="trip_id" value={x.id} />
                  <p className="muted">{t("substituteHelp", { used: x.passengers.length, total: x.seats })}</p>
                  <div className="form-grid">
                    <Select name="remove" id={`rm-${x.id}`} label={t("removePassengerLabel")} blank options={x.passengers.map((p) => [p.person_id, `${p.person_name} · ${p.person_ref}`])} />
                    <Select name="add" id={`ad-${x.id}`} label={t("addPassengerLabel")} blank options={candidates.filter((c) => !x.passengers.some((p) => p.person_id === c.id)).map((c) => [c.id, `${name(c)} · ${c.ref}`])} />
                    <Field name="reason" id={`sub-${x.id}`} label={t("reason")} required minLength={5} maxLength={300} wide />
                  </div>
                  <button className="btn">{t("updateList")}</button>
                </ActionForm>
              </details>
            )}
            {["awaiting_approval", "authorised", "sent_back"].includes(x.status) && (
              <ActionForm action="cancel_trip" className="step">
                <input type="hidden" name="trip_id" value={x.id} />
                <div className="form-grid"><Field name="reason" id={`cancel-${x.id}`} label={t("reason")} required minLength={5} maxLength={300} wide /></div>
                <button className="btn">{t("cancelTrip")}</button>
              </ActionForm>
            )}
          </li>
        ))}
      </ul>
    </>
  );
}

export async function Reconciliation({ query }: ScreenProps) {
  const [trips, { f, v, t, date }] = await Promise.all([read<Trip[]>("list_trips"), words()]);
  const shown = trips.filter((x) => ["authorised", "departed", "completed"].includes(x.status));
  const x = shown.find((r) => r.id === query.id);
  if (!x) {
    return (
      <>
        <p className="muted">{t("reconcileHelp")}</p>
        {shown.length === 0 ? <p className="panel">{t("noTripsToReconcile")}</p> : (
          <ul className="panel rows">
            {shown.map((r) => (
              <li key={r.id}>
                <Link href={`/${slugFor("S27")}?id=${r.id}`}><strong className="mono">{r.ref}</strong></Link>
                <span>{r.purpose}</span><span className="muted">{date(r.trip_date)} · {r.vehicle_number}</span>
                <Chip value={r.status} label={v(`trip_${r.status}`)} />
              </li>
            ))}
          </ul>
        )}
      </>
    );
  }
  const on = boarded(x);
  const pending = on.filter((p) => p.back === "pending");
  const open = on.filter((p) => p.back === "pending" || p.back === "not_returned");
  const stage = x.status === "authorised" ? 0 : x.status === "completed" ? 4 : !x.arrived_at ? 1 : open.length ? 2 : 3;
  return (
    <>
      <p className="links"><Link href={`/${slugFor("S27")}`}>{t("backToTrips")}</Link></p>
      <ol className="case-steps">
        {["tripStepDeparture", "tripStepArrival", "tripStepReturn", "tripStepVerify"].map((k, i) => (
          <li key={k} className={i < stage ? "done" : i === stage ? "here" : undefined}><span className="case-step"><span aria-hidden="true">{i < stage ? "✓" : i + 1}</span>{t(k)}</span></li>
        ))}
      </ol>
      <section className="panel"><TripFacts trip={x} /></section>
      {x.status !== "authorised" && (
        <Figures items={[[t("authorisedList"), x.passengers.length], [t("boardedCount"), on.length], [t("didNotTravel"), x.passengers.length - on.length],
          [t("returnedCount"), on.filter((p) => p.back === "returned").length], [t("transferredCount"), on.filter((p) => p.back === "transferred").length], [t("otherArrangement"), on.filter((p) => p.back === "other_arrangement").length],
          [t("notReturnedCount"), on.filter((p) => p.back === "not_returned").length, true], [t("unaccounted"), pending.length, true]]} />
      )}
      {x.status === "authorised" ? (
        <ActionForm action="record_departure" className="panel step">
          <input type="hidden" name="trip_id" value={x.id} />
          <fieldset className="checks column">
            <legend>{t("whoBoarded")}</legend>
            {x.passengers.map((p) => <label key={p.person_id}><input type="checkbox" name="boarded" value={p.person_id} /> {p.person_name} · {p.person_ref}</label>)}
          </fieldset>
          <div className="form-grid"><Field name="odometer_out" id={`out-${x.id}`} label={t("odometerOut")} type="number" required min={0} max={9999999} inputMode="numeric" /></div>
          <button className="btn btn-main">{t("recordDeparture")}</button>
        </ActionForm>
      ) : <Manifest trip={x} />}
      {x.status === "departed" && !x.arrived_at && (
        <ActionForm action="record_arrival" className="panel step">
          <div className="card-head"><h2>{t("arrivalTitle")}</h2></div>
          <input type="hidden" name="trip_id" value={x.id} />
          <fieldset className="checks column">
            <legend>{t("handedOverWho")}</legend>
            {on.map((p) => <label key={p.person_id}><input type="checkbox" name="handed" value={p.person_id} defaultChecked /> {p.person_name} · {p.person_ref}</label>)}
          </fieldset>
          <div className="form-grid">
            <Field name="received_by" id={`rb-${x.id}`} label={t("receivedBy")} required maxLength={120} defaultValue={x.receiving_officer ?? ""} />
            <Field name="note" id={`hn-${x.id}`} label={t("handoverNote")} maxLength={300} />
          </div>
          <button className="btn btn-main">{t("recordArrival")}</button>
        </ActionForm>
      )}
      {x.status === "departed" && (
        <>
          {open.length > 0 && (
            <details className="panel case-details" open={open.length > pending.length}>
              <summary>{t("returnOneByOne")}</summary>
              {open.map((p) => (
                <ActionForm key={`${p.person_id}-${p.back}`} action="record_return" className="step">
                  <h3>{t("returnFor", { name: p.person_name })}</h3>
                  <input type="hidden" name="trip_id" value={x.id} />
                  <input type="hidden" name="person_id" value={p.person_id} />
                  <div className="form-grid">
                    <Select name="back" id={`back-${x.id}-${p.person_id}`} label={f("status")} required blank options={["returned", "transferred", "other_arrangement"].map((k) => [k, v(`back_${k}`)])} />
                    <Field name="note" id={`note-${x.id}-${p.person_id}`} label={t("noteIfOther")} maxLength={300} />
                    <Field name="ack_ref" id={`ack-${x.id}-${p.person_id}`} label={t("ackRef")} maxLength={80} />
                  </div>
                  <button className="btn">{t("recordReturn")}</button>
                </ActionForm>
              ))}
            </details>
          )}
          <ActionForm action="complete_trip" className="panel step">
            <div className="card-head"><h2>{t("verifyReturnTitle")}</h2></div>
            <input type="hidden" name="trip_id" value={x.id} />
            <div className="form-grid"><Field name="odometer_in" id={`in-${x.id}`} label={t("odometerIn")} type="number" min={x.odometer_out ?? 0} max={9999999} inputMode="numeric" /></div>
            {pending.length > 0 && (
              <ReturnChoice people={pending.map((p) => ({ id: p.person_id, text: `${p.person_name} · ${p.person_ref}` }))}
                text={{ legend: t("returnQuestion"), all: t("everyoneCame"), some: t("someoneStayed"), who: t("whoDidNotReturn") }} />
            )}
            <button className="btn btn-main">{t("completeTrip")}</button>
          </ActionForm>
        </>
      )}
    </>
  );
}

export async function TrainingHome() {
  const [batches, trips, { v, t, date }] = await Promise.all([read<Batch[]>("list_batches"), read<Trip[]>("list_trips"), words()]);
  const all = batches.flatMap((b) => b.enrolments);
  const status = (list: { status: string }[], s: string) => list.filter((x) => x.status === s).length;
  return (
    <>
      <Figures items={[[t("batches"), batches.length], [t("workersEnrolled"), all.filter((e) => e.status !== "withdrawn").length], [t("completedTraining"), status(all, "completed")], [t("tripsWaiting"), status(trips, "awaiting_approval")], [t("tripsToDepart"), status(trips, "authorised"), true], [t("tripsToReconcile"), status(trips, "departed"), true]]} hrefs={[`/${slugFor("S25")}`, `/${slugFor("S25")}`, `/${slugFor("S25")}`, `/${slugFor("S26")}`, `/${slugFor("S27")}`, `/${slugFor("S27")}`]} />
      <h2>{t("batches")}</h2>
      {batches.length === 0 ? <p className="panel">{t("noBatches")}</p> : <ul className="panel rows">{batches.map((b) => <li key={b.id}><span>{b.title}</span><span>{b.provider} · {date(b.starts_on)}</span><span className="muted">{t("places", { used: active(b).length, total: b.capacity })}</span></li>)}</ul>}
      <h2>{t("trips")}</h2>
      {trips.length === 0 ? <p className="panel">{t("noTrips")}</p> : <ul className="panel rows">{trips.map((x) => <li key={x.id}><span className="mono">{x.ref}</span><span>{x.purpose}</span><span className="muted">{date(x.trip_date)}</span><Chip value={x.status} label={v(`trip_${x.status}`)} /></li>)}</ul>}
    </>
  );
}
