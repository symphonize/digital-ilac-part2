/** Welfare schemes of the Board and who in a worker's family can receive them, worked out from the record. Conditions follow the Board's published scheme listings. */
import { bocwState } from "./bocw";

export type Who = { id: string | null; name: string; relation: string | null };
export type Outcome = { key: string; status: "eligible" | "not_eligible" | "register" | "renew" | "pending"; who: Who[]; reason?: string };
type Member = { id: string; name: string; relation: string; dob: string | null; gender: string | null };
type Worker = { name_en: string; gender: string | null; dob: string | null; bocw_status: string; bocw_valid_until: string | null };

export const SCHEME_KEYS = ["marriage", "maternity", "education", "accident", "funeral", "disability", "skill", "training", "unregistered_relief"] as const;

/** Everything a worker can ask for: the Board's schemes and the other services the centre arranges. */
export const SERVICE_KEYS = [...SCHEME_KEYS, "job_placement", "skill_training", "health_support", "ration_support"] as const;

/** The departments that handle each service, most relevant first. A service not listed here can go to any department. */
export const DEPARTMENTS_FOR: Record<string, string[]> = {
  marriage: ["labour"], maternity: ["labour"], accident: ["labour"], funeral: ["labour"], disability: ["labour"], skill: ["labour"], unregistered_relief: ["labour"],
  education: ["education", "labour"], training: ["skill", "labour"],
  job_placement: ["skill"], skill_training: ["skill"], health_support: ["health"], ration_support: ["civil_supplies"],
};

const age = (dob: string | null, now = new Date()) => {
  if (!dob) return null;
  const d = new Date(dob);
  let n = now.getFullYear() - d.getFullYear();
  if (now.getMonth() < d.getMonth() || (now.getMonth() === d.getMonth() && now.getDate() < d.getDate())) n--;
  return n;
};
const between = (m: Member, from: number, to: number) => { const a = age(m.dob); return a !== null && a >= from && a <= to; };
const member = (m: Member): Who => ({ id: m.id, name: m.name, relation: m.relation });

export function eligibility(person: Worker, members: Member[]): Outcome[] {
  const state = bocwState(person);
  const valid = state === "registered";
  const self: Who = { id: null, name: person.name_en, relation: null };
  const children = members.filter((m) => m.relation === "son" || m.relation === "daughter");
  const out = (key: string, who: Who[], reason: string): Outcome => (who.length ? { key, status: "eligible", who } : { key, status: "not_eligible", who: [], reason });
  const need = (key: string, who: () => Who[], reason: string): Outcome => (valid ? out(key, who(), reason) : { key, status: "not_eligible", who: [], reason: state === "not_registered" ? "reasonRegister" : state === "applied" ? "reasonApplied" : "reasonRenew" });
  const workerAge = age(person.dob);
  return [
    need("marriage", () => [...(person.gender === "female" ? [self] : []), ...members.filter((m) => m.relation === "daughter" && (age(m.dob) ?? 18) >= 18).slice(0, 2).map(member)], "reasonMarriage"),
    need("maternity", () => [...(person.gender === "female" ? [self] : []), ...members.filter((m) => m.relation === "spouse" && m.gender === "female").map(member)], "reasonMaternity"),
    need("education", () => children.filter((m) => between(m, 13, 25)).map(member), "reasonEducation"),
    need("accident", () => [self], ""),
    need("funeral", () => [self], ""),
    need("disability", () => [self], ""),
    need("skill", () => (workerAge === null || (workerAge >= 18 && workerAge <= 60) ? [self] : []), "reasonAge"),
    need("training", () => members.filter((m) => ["son", "daughter", "spouse"].includes(m.relation) && between(m, 16, 35)).map(member), "reasonTraining"),
    // Open to the dependants of a worker who was not registered.
    state === "registered" ? { key: "unregistered_relief", status: "not_eligible", who: [], reason: "reasonRegistered" } : { key: "unregistered_relief", status: "eligible", who: members.filter((m) => ["spouse", "son", "daughter", "parent"].includes(m.relation)).map(member).concat(members.length ? [] : [self]) },
  ];
}

/** What the worker should do about the registration itself. */
export const registrationStep = (person: Worker): "register" | "renew" | "pending" | null => {
  const state = bocwState(person);
  return state === "not_registered" ? "register" : state === "expired" || state === "lapsed" ? "renew" : state === "applied" ? "pending" : null;
};
