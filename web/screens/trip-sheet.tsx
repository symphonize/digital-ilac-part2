// Trip Authorisation and Passenger Reconciliation Statement, printed in English and Telugu. The list continues on further pages.
import en from "@/messages/en.json";
import te from "@/messages/te.json";
import type { Trip } from "./types";

const both = (a: string, b: string) => (!b || a === b ? a : `${a} / ${b}`);
const ui = (k: string) => both((en.ui as Record<string, string>)[k], (te.ui as Record<string, string>)[k]);
const f = (k: string) => both((en.fields as Record<string, string>)[k], (te.fields as Record<string, string>)[k]);
const v = (k: string) => both((en.values as Record<string, string>)[k] ?? k, (te.values as Record<string, string>)[k] ?? "");
const at = (x?: string | null, time = false) => (x ? new Intl.DateTimeFormat("en-IN", { day: "2-digit", month: "short", year: "numeric", ...(time ? { hour: "2-digit", minute: "2-digit" } : {}), timeZone: "Asia/Kolkata" }).format(new Date(x)) : "—");

export function TripSheet({ x, centre }: { x: Trip; centre: string }) {
  const on = x.passengers.filter((p) => p.outward === "boarded");
  const count = (back: string) => on.filter((p) => p.back === back).length;
  const rows: [string, React.ReactNode][] = [
    [ui("tripNumber"), x.ref], [f("trip_date"), at(x.trip_date)], [ui("centreName"), centre], [ui("batch"), x.batch],
    [f("purpose"), x.purpose], [f("destination"), x.destination], [f("route"), x.route], [f("stops"), x.stops],
    [f("planned_departure"), at(x.planned_departure, true)], [f("planned_return"), at(x.planned_return, true)], [ui("actualDeparture"), at(x.departed_at, true)], [ui("actualArrival"), at(x.arrived_at, true)], [ui("actualReturn"), at(x.completed_at, true)],
    [f("vehicle_number"), x.vehicle_number], [f("seats"), x.seats], [f("licence_until"), at(x.licence_until)], [f("fitness_until"), at(x.fitness_until)],
    [f("driver_name"), `${x.driver_name} ${x.driver_contact ?? ""}`], [f("escort_name"), `${x.escort_name ?? "—"} ${x.escort_contact ?? ""}`], [f("receiving_officer"), x.received_by ?? x.receiving_officer],
    [f("readiness_ref"), x.readiness_ref], [f("briefing"), x.briefing], [f("emergency_contact"), x.emergency_contact],
    [ui("outwardCount"), on.length], [ui("returnedCount"), count("returned")], [ui("transferredCount"), count("transferred")], [ui("otherArrangement"), count("other_arrangement")], [ui("unresolved"), count("pending") + count("not_returned")],
  ];
  return (
    <article className="la01">
      <header><strong>APBOCWWB</strong><h1>{ui("tripStatementTitle")}</h1></header>
      <table><tbody>{rows.map(([k, value]) => <tr key={k}><th scope="row">{k}</th><td>{value || value === 0 ? value : "—"}</td></tr>)}</tbody></table>
      <table>
        <thead><tr><th>{ui("serial")}</th><th>{f("worker_ref")}</th><th>{ui("boardingHandover")}</th><th>{ui("returnOrAlternative")}</th><th>{ui("ackException")}</th></tr></thead>
        <tbody>{x.passengers.map((p, i) => <tr key={p.person_id}><td>{i + 1}</td><td>{p.person_name}<br />{p.person_ref}</td><td>{v(`out_${p.outward}`)}{p.handed_over ? ` · ${ui("handedOver")}` : ""}</td><td>{v(`back_${p.back}`)}</td><td>{[p.ack_ref, p.back_note].filter(Boolean).join(" · ")}</td></tr>)}</tbody>
      </table>
      <p>{ui("tripInstructions")}</p>
      <div className="signs">
        {([["signAuthorising", x.decided_by_name], ["signDriver", [x.driver_name, x.escort_name].filter(Boolean).join(", ")], ["signReceiving", x.received_by], ["signVerifying", x.verified_by]] as const).map(([k, who]) => (
          <div key={k}><strong>{ui(k)}</strong><p>{who ?? ""}</p><p>{ui("signature")}: ______________</p></div>
        ))}
      </div>
    </article>
  );
}
