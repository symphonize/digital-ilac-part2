// DEM-04: S23 employers and demand, S24 job mela and placement, S37 the employer's own workspace.
import Link from "next/link";
import { ActionForm } from "@/components/ActionForm";
import { RecordPicker } from "@/components/RecordPicker";
import { Reveal } from "@/components/Reveal";
import { WorkerPick } from "@/components/WorkerPick";
import { read } from "@/lib/api";
import { type Requisition, requisitionLabels, Requisitions } from "./requisition";
import { slugFor } from "@/lib/pages";
import { Figures } from "./figures";
import type { Candidate, Employer, JobEvent, Offer, ScreenProps, Vacancy, Worksite } from "./types";
import { Chip, Field, Select, words } from "./ui";

const today = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(new Date());
const openPositions = (list: Vacancy[]) => list.filter((x) => x.status === "open").reduce((sum, x) => sum + Math.max(0, x.positions - x.filled), 0);
const filledPositions = (list: Vacancy[]) => list.reduce((sum, x) => sum + x.filled, 0);
const count = (list: Offer[], status: string) => list.filter((o) => o.status === status).length;

export async function VacancyTable({ vacancies, manage }: { vacancies: Vacancy[]; manage?: boolean }) {
  const { f, v, t, wage } = await words();
  if (!vacancies.length) return <p className="panel">{t("noVacancies")}</p>;
  return (
    <div className="table-wrap">
      <table>
        <thead><tr><th>{f("ref")}</th><th>{f("job_role")}</th><th>{t("employer")}</th><th>{f("wage")}</th><th>{f("location")}</th><th>{t("filledOf")}</th><th>{f("status")}</th>{manage && <th />}</tr></thead>
        <tbody>
          {vacancies.map((x) => (
            <tr key={x.id}>
              <td className="mono">{x.ref}</td>
              <td>{x.job_role}{x.skills && <><br /><span className="muted">{x.skills}</span></>}</td>
              <td>{x.employer}</td><td>{wage(x)}</td>
              <td>{x.location}{x.worksite && <><br /><span className="muted">{x.worksite}</span></>}</td>
              <td>{x.filled} / {x.positions}</td>
              <td><Chip value={x.status === "open" ? "active" : "cancelled"} label={v(`vac_${x.status}`)} /></td>
              {manage && (
                <td>
                  <ActionForm key={x.status} action="set_vacancy" className="inline">
                    <input type="hidden" name="vacancy_id" value={x.id} />
                    <button className="btn btn-small" name="status" value={x.status === "open" ? "closed" : "open"}>{t(x.status === "open" ? "closeDemand" : "reopenDemand")}</button>
                  </ActionForm>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** Each offer on one row, with the step the officer or employer can take next. */
export async function OfferList({ offers, empty }: { offers: Offer[]; empty: string }) {
  const { f, v, t, date, wage } = await words();
  if (!offers.length) return <p className="panel">{empty}</p>;
  return (
    <div className="table-wrap">
      <table>
        <thead><tr><th>{f("worker_ref")}</th><th>{t("vacancy")}</th><th>{f("status")}</th><th>{t("nextStep")}</th></tr></thead>
        <tbody>
          {offers.map((o) => (
            <tr key={o.id}>
              <td><strong>{o.person_name}</strong><br /><span className="mono muted">{o.person_ref} · {o.ref}</span></td>
              <td>{o.job_role}<br /><span className="muted">{o.employer} · {wage(o)}</span>{o.event && <><br /><span className="muted">{o.event}</span></>}</td>
              <td>
                <Chip value={o.status} label={v(`offer_${o.status}`)} />
                {o.accepted_at && <><br /><span className="muted">{t("acceptedOn", { date: date(o.accepted_at) })}</span></>}
                {o.joined_on && <><br /><span className="muted">{t(o.status === "joined" ? "joinedOn" : "joiningOn", { date: date(o.joined_on) })} · {o.joining_evidence}</span></>}
                {o.note && <><br /><span className="muted">{o.note}</span></>}
              </td>
              <td>
                {o.status === "offered" ? <span className="muted">{t("awaitingWorker")}</span>
                  : o.status === "referred" ? (
                    <ActionForm action="offer_step" className="step">
                      <input type="hidden" name="offer_id" value={o.id} />
                      <div className="buttons">
                        <button className="btn btn-small btn-main" name="step" value="offered">{t("makeOffer")}</button>
                        <button className="btn btn-small" name="step" value="not_selected">{t("notSelected")}</button>
                      </div>
                    </ActionForm>
                  ) : o.status === "accepted" ? (
                    <Reveal label={t("recordJoining")} main>
                      <ActionForm action="offer_step" className="step">
                        <input type="hidden" name="offer_id" value={o.id} />
                        <div className="form-grid">
                          <Field name="joined_on" id={`on-${o.id}`} label={t("joiningDate")} type="date" required min={o.accepted_at ? o.accepted_at.slice(0, 10) : undefined} defaultValue={o.joined_on ?? today()} />
                          <Field name="evidence" id={`ev-${o.id}`} label={t("joiningEvidence")} required minLength={3} maxLength={120} />
                        </div>
                        <p className="muted">{t("joiningDateHelp")}</p>
                        <button className="btn btn-main" name="step" value="joined">{t("confirmJoining")}</button>
                      </ActionForm>
                      <ActionForm action="offer_step" className="step">
                        <input type="hidden" name="offer_id" value={o.id} />
                        <div className="form-grid"><Field name="note" id={`nj-${o.id}`} label={t("reason")} required minLength={5} maxLength={300} /></div>
                        <button className="btn" name="step" value="not_joined">{t("didNotJoin")}</button>
                      </ActionForm>
                    </Reveal>
                  ) : "—"}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** Positions filled at a job mela, and every spot offer made there. */
async function SpotOffers({ offers, vacancies }: { offers: Offer[]; vacancies: Vacancy[] }) {
  const { v, t, date, wage } = await words();
  const spot = offers.filter((o) => o.event_id);
  return (
    <>
      <h2>{t("spotOffers")}</h2>
      <Figures items={[[t("positionsFilled"), filledPositions(vacancies)], [t("spotOffers"), spot.length], [t("offersAccepted"), spot.filter((o) => ["accepted", "joined"].includes(o.status)).length]]} />
      {spot.length === 0 ? <p className="panel">{t("noSpotOffers")}</p> : (
        <div className="table-wrap">
          <table>
            <thead><tr><th>{t("jobMela")}</th><th>{t("vacancy")}</th><th>{t("registeredWorker")}</th><th>{t("acceptedOnHead")}</th><th>{t("joiningHead")}</th><th>{t("result")}</th></tr></thead>
            <tbody>{spot.map((o) => (
              <tr key={o.id}>
                <td>{o.event}</td><td>{o.job_role}<br /><span className="muted">{wage(o)}</span></td><td>{o.person_name}<br /><span className="muted mono">{o.person_ref}</span></td>
                <td>{o.accepted_at ? date(o.accepted_at) : "—"}</td><td>{o.joined_on ? date(o.joined_on) : "—"}</td><td><Chip value={o.status} label={v(`offer_${o.status}`)} /></td>
              </tr>
            ))}</tbody>
          </table>
        </div>
      )}
    </>
  );
}

/** Each worksite record with the vacancies linked to it. */
async function SiteRecords({ sites, vacancies, registry, bare }: { sites: Worksite[]; vacancies: Vacancy[]; registry?: boolean; bare?: boolean }) {
  const { f, t } = await words();
  return (
    <>
      {!bare && <h2>{t("worksiteRecords")}</h2>}
      {registry && <p className="links"><Link href={`/${slugFor("S16")}`}>{t("openWorksiteRegistry")}</Link></p>}
      {sites.length === 0 ? <p className="panel">{t("noRecords")}</p> : (
        <div className="table-wrap">
          <table>
            <thead><tr><th>{f("ref")}</th><th>{t("siteName")}</th><th>{t("employer")}</th><th>{f("address")}</th><th>{t("linkedDemand")}</th></tr></thead>
            <tbody>{sites.map((s) => {
              const linked = vacancies.filter((x) => x.worksite === s.name);
              return <tr key={s.id}><td className="mono">{s.ref}</td><td>{s.name}</td><td>{s.employer}</td><td>{s.address}</td><td>{linked.length ? linked.map((x) => <span key={x.id} className="block">{x.ref} · {x.job_role}</span>) : "—"}</td></tr>;
            })}</tbody>
          </table>
        </div>
      )}
    </>
  );
}

async function VacancyForm({ employers, sites, bare }: { employers?: Employer[]; sites?: Worksite[]; bare?: boolean }) {
  const { f, v, t } = await words();
  return (
    <ActionForm action="add_vacancy" className="panel" reset>
      {!bare && <div className="card-head"><h2>{t("addVacancy")}</h2></div>}
      <div className="form-grid">
        {employers && <Select name="employer_id" label={t("employer")} required blank options={employers.map((e) => [e.id, `${e.name} · ${e.ref}`])} />}
        <Field name="job_role" label={f("job_role")} required minLength={2} maxLength={120} />
        <Field name="skills" label={f("skills")} maxLength={200} />
        <Field name="positions" label={f("positions")} type="number" required min={1} max={5000} />
        <Field name="wage_amount" label={t("wageAmount")} type="number" required min={1} max={99999999} step="0.01" inputMode="decimal" />
        <Select name="wage_period" label={t("wagePeriod")} required options={["day", "week", "month"].map((k) => [k, v(`wage_per_${k}`)])} />
        <Field name="location" label={f("location")} required minLength={3} maxLength={200} />
        {sites && <Select name="worksite_id" label={t("siteName")} blank options={sites.map((s) => [s.id, `${s.name} · ${s.ref}`])} />}
      </div>
      <button className="btn btn-main">{t("addVacancy")}</button>
    </ActionForm>
  );
}

/** Requisitions, vacancies, employers and worksites each on their own tab; the forms open from a button. */
export async function Employers({ query }: ScreenProps) {
  const [employers, vacancies, sites, requisitions, l, { f, v, t }] = await Promise.all([
    read<Employer[]>("list_employers"), read<Vacancy[]>("list_vacancies"), read<Worksite[]>("list_worksites"), read<Requisition[]>("list_requisitions"), requisitionLabels(), words()]);
  const tabs: [string, string][] = [["requisitions", `${l.tab} (${requisitions.length})`], ["vacancies", `${t("tabVacancies")} (${vacancies.length})`], ["employers", `${t("employers")} (${employers.length})`], ["sites", `${t("tabSites")} (${sites.length})`]];
  const tab = tabs.some(([k]) => k === query.tab) ? query.tab! : "requisitions";
  return (
    <>
      <nav className="record-tabs" aria-label={t("employers")}>
        {tabs.map(([k, label]) => <Link key={k} href={`/${slugFor("S23")}?tab=${k}`} aria-current={tab === k ? "page" : undefined} scroll={false}>{label}</Link>)}
      </nav>
      {tab === "requisitions" && <Requisitions role="employment" employers={employers} sites={sites} bare />}
      {tab === "vacancies" && (
        <>
          <VacancyTable vacancies={vacancies} manage />
          <Reveal label={t("addVacancy")} main><VacancyForm employers={employers} sites={sites} bare /></Reveal>
        </>
      )}
      {tab === "employers" && (
        <>
          {employers.length === 0 ? <p className="panel">{t("noRecords")}</p> : (
            <div className="table-wrap">
              <table>
                <thead><tr><th>{f("ref")}</th><th>{t("employer")}</th><th>{f("industry")}</th><th>{f("contact")}</th><th>{f("status")}</th></tr></thead>
                <tbody>{employers.map((e) => <tr key={e.id}><td className="mono">{e.ref}</td><td>{e.name}</td><td>{e.industry}</td><td>{e.contact}{e.mobile && <><br /><span className="muted">{e.mobile}</span></>}</td><td><Chip value={e.verified ? "verified" : "pending"} label={v(e.verified ? "verified" : "pending")} /></td></tr>)}</tbody>
              </table>
            </div>
          )}
          <Reveal label={t("addEmployer")} main>
            <ActionForm action="add_employer" className="panel" reset>
              <div className="form-grid">
                <Field name="name" label={t("employer")} required minLength={3} maxLength={150} />
                <Field name="industry" label={f("industry")} required minLength={2} maxLength={80} />
                <Field name="contact" label={f("contact")} required minLength={2} maxLength={120} />
                <Field name="mobile" label={f("mobile")} pattern="[6-9][0-9]{9}" inputMode="numeric" />
              </div>
              <div className="checks"><label><input type="checkbox" name="verified" value="true" /> {t("employerChecked")}</label></div>
              <button className="btn btn-main">{t("addEmployer")}</button>
            </ActionForm>
          </Reveal>
        </>
      )}
      {tab === "sites" && <SiteRecords sites={sites} vacancies={vacancies} registry bare />}
    </>
  );
}

/** One job mela at a time, with its parts on separate tabs so nothing has to be scrolled past. */
export async function JobMela({ query }: ScreenProps) {
  const [events, offers, vacancies, candidates, { f, t, date, name }] = await Promise.all([
    read<JobEvent[]>("list_events"), read<Offer[]>("list_offers"), read<Vacancy[]>("list_vacancies"), read<Candidate[]>("list_candidates"), words()]);
  const event = events.find((e) => e.id === query.id) ?? events[0];
  const registered = new Set(event?.registrations.map((r) => r.person_id));
  const open = vacancies.filter((x) => x.status === "open");
  const tab = ["workers", "offers", "new"].includes(query.tab ?? "") ? query.tab! : event ? "desk" : "new";
  const link = (k: string) => `/${slugFor("S24")}?${new URLSearchParams({ ...(event ? { id: event.id } : {}), ...(k === "desk" ? {} : { tab: k }) })}`;
  const tabs: [string, string][] = [
    ...(event ? [["desk", t("melaDesk")], ["workers", `${t("registeredWorkers")} (${event.registrations.length})`]] as [string, string][] : []),
    ["offers", `${t("offersAndJoining")} (${offers.length})`], ["new", t("addEvent")],
  ];
  return (
    <>
      {event && (
        <div className="mela-bar">
          <RecordPicker path={`/${slugFor("S24")}`} selected={event.id} label={t("jobMela")} blank={t("chooseEvent")} options={events.map((e) => ({ id: e.id, text: `${e.ref} · ${e.name} · ${date(e.held_on)}` }))} />
          <p className="muted">{event.venue} · {t("places", { used: event.registrations.length, total: event.capacity })}</p>
        </div>
      )}
      <nav className="record-tabs" aria-label={t("jobMela")}>
        {tabs.map(([k, label]) => <Link key={k} href={link(k)} aria-current={tab === k ? "page" : undefined} scroll={false}>{label}</Link>)}
      </nav>

      {tab === "desk" && event && (
        <>
          <Figures items={[[t("registered"), event.registrations.length], [t("offersMade"), event.offers], [t("offersAccepted"), event.accepted], [t("workersJoined"), event.joined]]} />
          <div className="split">
            <ActionForm action="register_for_event" className="panel" key={`reg-${event.id}-${event.registrations.length}`} reset>
              <div className="card-head"><h2>{t("registerWorker")}</h2></div>
              <input type="hidden" name="event_id" value={event.id} />
              <WorkerPick name="person_id" id="register-person" label={f("worker_ref")} placeholder={t("typeWorker")} none={t("noWorkerMatch")}
                options={candidates.filter((c) => !registered.has(c.id)).map((c) => ({ id: c.id, name: name(c), ref: c.ref, extra: c.occupation ?? undefined }))} />
              <button className="btn btn-main">{t("register")}</button>
            </ActionForm>
            <ActionForm action="record_offer" className="panel" key={`offer-${event.id}`} reset>
              <div className="card-head"><h2>{t("spotOffer")}</h2></div>
              <input type="hidden" name="event_id" value={event.id} />
              <Select name="person_id" id="offer-person" label={t("registeredWorker")} required blank options={event.registrations.map((r) => [r.person_id, `${r.person_name} · ${r.person_ref}`])} />
              <Select name="vacancy_id" label={t("vacancy")} required blank options={open.map((x) => [x.id, `${x.job_role} · ${x.employer} · ${x.ref}`])} />
              <Select name="status" id="offer-status" label={t("result")} required options={[["offered", t("offerNow")], ["referred", t("referToEmployer")]]} />
              <div className="checks"><label><input type="checkbox" name="consent" value="true" /> {t("consentEmployer")}</label></div>
              <button className="btn btn-main">{t("saveOffer")}</button>
            </ActionForm>
          </div>
        </>
      )}

      {tab === "workers" && event && (event.registrations.length === 0 ? <p className="panel">{t("noRegistrations")}</p> : (
        <div className="table-wrap">
          <table>
            <thead><tr><th>{t("tokenHead")}</th><th>{f("name_en")}</th><th>{f("ref")}</th></tr></thead>
            <tbody>{event.registrations.map((r) => <tr key={r.person_id}><td>{r.token}</td><td>{r.person_name}</td><td className="mono">{r.person_ref}</td></tr>)}</tbody>
          </table>
        </div>
      ))}

      {tab === "offers" && <OfferList offers={offers} empty={t("noOffers")} />}

      {tab === "new" && (
        <ActionForm action="add_event" className="panel" reset>
          <div className="card-head"><h2>{t("addEvent")}</h2></div>
          <div className="form-grid">
            <Field name="name" id="event-name" label={t("eventName")} required minLength={3} maxLength={150} />
            <Field name="held_on" label={f("held_on")} type="date" required min={today()} />
            <Field name="venue" label={f("venue")} required minLength={3} maxLength={200} />
            <Field name="capacity" label={f("capacity")} type="number" required min={1} max={5000} />
          </div>
          <button className="btn btn-main">{t("addEvent")}</button>
        </ActionForm>
      )}
    </>
  );
}

export async function EmployerWorkspace() {
  const [employers, vacancies, offers, sites, { f, t }] = await Promise.all([read<Employer[]>("list_employers"), read<Vacancy[]>("list_vacancies"), read<Offer[]>("list_offers"), read<Worksite[]>("list_worksites"), words()]);
  const own = employers[0];
  if (!own) return <p className="panel">{t("noEmployer")}</p>;
  return (
    <>
      <section className="panel">
        <div className="card-head"><h2>{own.name}</h2><span className="mono">{own.ref}</span></div>
        <p>{own.industry} · {f("contact")}: {own.contact}{own.mobile && ` · ${own.mobile}`}</p>
      </section>
      <Requisitions role="employer" sites={sites} />
      <h2>{t("myVacancies")}</h2>
      <VacancyTable vacancies={vacancies} manage />
      <VacancyForm sites={sites} />
      <SiteRecords sites={sites} vacancies={vacancies} />
      <SpotOffers offers={offers} vacancies={vacancies} />
      <h2>{t("candidatesAndOffers")}</h2>
      <OfferList offers={offers} empty={t("noOffers")} />
    </>
  );
}

export async function EmploymentHome() {
  const [employers, vacancies, events, offers, { t, date }] = await Promise.all([read<Employer[]>("list_employers"), read<Vacancy[]>("list_vacancies"), read<JobEvent[]>("list_events"), read<Offer[]>("list_offers"), words()]);
  const next = events.filter((e) => e.held_on >= today());
  return (
    <>
      <Figures items={[[t("employers"), employers.length], [t("openPositions"), openPositions(vacancies)], [t("positionsFilled"), filledPositions(vacancies)], [t("upcomingMelas"), next.length], [t("awaitingAnswer"), count(offers, "offered"), true], [t("joiningToConfirm"), count(offers, "accepted"), true], [t("workersJoined"), count(offers, "joined")]]} hrefs={[`/${slugFor("S23")}`, `/${slugFor("S23")}`, `/${slugFor("S24")}`, `/${slugFor("S24")}`, `/${slugFor("S24")}`, `/${slugFor("S24")}`, `/${slugFor("S24")}`]} />
      <h2>{t("upcomingMelas")}</h2>
      {next.length === 0 ? <p className="panel">{t("noEvents")}</p> : <ul className="panel rows">{next.map((e) => <li key={e.id}><span>{e.name}</span><span>{date(e.held_on)} · {e.venue}</span><span className="muted">{t("places", { used: e.registrations.length, total: e.capacity })}</span></li>)}</ul>}
      <h2>{t("demand")}</h2>
      <VacancyTable vacancies={vacancies.filter((x) => x.status === "open")} />
    </>
  );
}

export async function EmployerHome() {
  const [vacancies, offers, { t }] = await Promise.all([read<Vacancy[]>("list_vacancies"), read<Offer[]>("list_offers"), words()]);
  const act = offers.filter((o) => o.status === "referred" || o.status === "accepted");
  return (
    <>
      <Figures items={[[t("openPositions"), openPositions(vacancies)], [t("positionsFilled"), filledPositions(vacancies)], [t("referredToYou"), count(offers, "referred"), true], [t("awaitingAnswer"), count(offers, "offered")], [t("joiningToConfirm"), count(offers, "accepted"), true], [t("workersJoined"), count(offers, "joined")]]} hrefs={[`/${slugFor("S37")}`, `/${slugFor("S37")}`, `/${slugFor("S37")}`, `/${slugFor("S37")}`, `/${slugFor("S37")}`, `/${slugFor("S37")}`]} />
      <h2>{t("myVacancies")}</h2>
      <VacancyTable vacancies={vacancies} />
      <h2>{t("needsYourAction")}</h2>
      <OfferList offers={act} empty={t("nothingToApprove")} />
      <SpotOffers offers={offers} vacancies={vacancies} />
    </>
  );
}
