// Creates (or updates) the centres and the 14 sign-in accounts. Safe to run again.
import { createClient } from "@supabase/supabase-js";
import { ACCOUNTS, CENTRES, emailFor } from "../lib/accounts.ts";
import { legacyWorkers } from "./legacy.mjs";
import { loadSources } from "./knowledge.mjs";

const { SUPABASE_URL: url, SUPABASE_SERVICE_ROLE_KEY: key, QUICK_SIGNIN_PASSWORD: password } = process.env;
if (!url || !key || !password || password.length < 16) {
  throw new Error("Set SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY and a QUICK_SIGNIN_PASSWORD of at least 16 characters in .env.local");
}
const db = createClient(url, key, { auth: { persistSession: false } });
const check = <T extends { error: unknown }>(r: T) => { if (r.error) throw r.error; return r; };

check(await db.from("centres").upsert(CENTRES));
const existing = check(await db.auth.admin.listUsers({ perPage: 1000 })).data.users;
for (const a of ACCOUNTS) {
  const email = emailFor(a.id);
  const found = existing.find((u) => u.email === email);
  const user = found
    ? check(await db.auth.admin.updateUserById(found.id, { password })).data.user
    : check(await db.auth.admin.createUser({ email, password, email_confirm: true })).data.user;
  const district = CENTRES.find((c) => c.code === a.centre)!.district;
  check(await db.from("profiles").upsert({ id: user!.id, role: a.role, name_en: a.en, name_te: a.te, centre_code: a.centre, district, department: null }));
  console.log("ready", a.id);
}

// The worker account's own register entry, so the worker sees a profile and the desk can find an existing person.
const worker = check(await db.from("profiles").select("id").eq("role", "worker").single()).data!;
const has = check(await db.from("persons").select("id").eq("user_id", worker.id).maybeSingle()).data;
if (!has) {
  const person = check(await db.from("persons").insert({
    centre_code: "S12", user_id: worker.id, name_en: "Nalla Siva Kumar", name_te: "నల్లా శివ కుమార్", gender: "male", dob: "1988-06-15",
    mobile: "9848012345", address: "Old Bus Stand Road, Mangalagiri", occupation: "Mason", experience_years: 12, status: "verified",
  }).select("id").single()).data!;
  check(await db.from("household_members").insert([
    { person_id: person.id, name: "Nalla Padma", relation: "spouse", dob: "1991-02-10", gender: "female", occupation: "Construction helper" },
    { person_id: person.id, name: "Nalla Charan", relation: "son", dob: "2012-08-21", gender: "male", education: "Class 9" },
  ]));
  check(await db.from("documents").insert(["photo", "identity", "address", "bocw_card"].map((kind) => ({ person_id: person.id, kind, status: "verified" }))));
  console.log("ready worker register entry");
}

// Starting worksites for field capture.
check(await db.from("worksites").upsert([
  { centre_code: "S12", name: "Capital Works Block C", employer: "Sri Venkateswara Constructions", address: "Mandadam Road, Mangalagiri" },
  { centre_code: "S12", name: "Municipal School Building", employer: "Amaravati Infra Works", address: "Tadepalli, Guntur District" },
], { onConflict: "centre_code,name", ignoreDuplicates: true }));
console.log("ready worksites");

// One referral already past its due date, so pendency and escalation can be worked on from the start.
const existing_referrals = check(await db.from("referrals").select("id").limit(1)).data!;
if (!existing_referrals.length) {
  const person = check(await db.from("persons").select("id, ref, name_en").eq("user_id", worker.id).single()).data!;
  const day = 86_400_000;
  const started = new Date(Date.now() - 20 * day);
  const referral = check(await db.from("referrals").insert({
    centre_code: "S12", person_id: person.id, person_ref: person.ref, person_name: person.name_en, department: "labour",
    scheme: "Construction worker accident relief", need: "Relief application after a worksite injury", status: "acknowledged",
    clock_start: started.toISOString(), sla_days: 15, due_at: new Date(started.getTime() + 15 * day).toISOString(),
    ack_reference: "LAB/GNT/1043", acknowledged_at: new Date(started.getTime() + 2 * day).toISOString(), created_at: started.toISOString(),
  }).select("id").single()).data!;
  check(await db.from("referral_events").insert([
    { referral_id: referral.id, at: started.toISOString(), action: "created", note: "Construction worker accident relief", by_name: "Bathula Naveen Kumar", by_role: "facilitation" },
    { referral_id: referral.id, at: new Date(started.getTime() + 2 * day).toISOString(), action: "acknowledged", note: "LAB/GNT/1043", by_name: "Peddinti Rajani", by_role: "department" },
  ]));
  console.log("ready overdue referral");
}


// Starting employer (linked to the employer account), vacancy, job mela and training batch.
const employer = check(await db.from("profiles").select("id").eq("role", "employer").single()).data!;
let org = check(await db.from("employers").select("id").eq("user_id", employer.id).maybeSingle()).data;
if (!org) {
  org = check(await db.from("employers").upsert({
    centre_code: "S12", user_id: employer.id, name: "Sri Venkateswara Constructions", contact: "Site office", industry: "Construction", verified: true,
  }, { onConflict: "centre_code,name" }).select("id").single()).data!;
  console.log("ready employer");
}
const inDays = (n: number) => new Date(Date.now() + n * 86_400_000).toISOString().slice(0, 10);
if (!check(await db.from("vacancies").select("id").limit(1)).data!.length) {
  const site = check(await db.from("worksites").select("id").eq("centre_code", "S12").eq("name", "Capital Works Block C").single()).data!;
  const vacancy = check(await db.from("vacancies").insert({
    centre_code: "S12", employer_id: org.id, worksite_id: site.id, job_role: "Mason", skills: "Brick and block work",
    wage: "₹750 per day", location: "Mandadam Road, Mangalagiri", positions: 5,
  }).select("id").single()).data!;
  check(await db.from("job_events").upsert({ centre_code: "S12", name: "Mangalagiri Construction Job Mela", held_on: inDays(3), venue: "Municipal Town Hall, Mangalagiri", capacity: 200 }, { onConflict: "centre_code,name,held_on" }));
  check(await db.from("training_batches").upsert({ centre_code: "S12", title: "Construction site safety", provider: "National Academy of Construction", worksite_id: site.id, vacancy_id: vacancy.id, starts_on: inDays(3), capacity: 30 }, { onConflict: "centre_code,title,starts_on" }));
  console.log("ready vacancy, job mela and training batch");
}
// Wages carry an amount and a period.
check(await db.from("vacancies").update({ wage_amount: 750, wage_period: "day", wage: "₹750 per day" }).is("wage_amount", null).like("wage", "₹750%"));

// DEM-01: the worker's BOCW registration, due for renewal soon, and the household baseline.
const own = check(await db.from("persons").select("id, ref, bocw_number").eq("user_id", worker.id).single()).data!;
if (!own.bocw_number) {
  check(await db.from("persons").update({ bocw_number: "AP/GNT/BOCW/104578", bocw_status: "registered", bocw_valid_until: inDays(45) }).eq("id", own.id));
  console.log("ready BOCW registration");
}
check(await db.from("household_baselines").upsert({ person_id: own.id, housing: "rented", ration_card: "rice_card", income_band: "10000_20000", native_district: "Guntur", earning_members: 2, school_age_children: 1, bank_account: true, by_name: "Kancharla Ravi Teja" }, { onConflict: "person_id", ignoreDuplicates: true }));

// DEM-03: a welfare referral to follow in the pendency list.
if (!check(await db.from("referrals").select("id").eq("scheme", "Welfare: Marriage assistance")).data!.length) {
  const person = check(await db.from("persons").select("id, ref, name_en").eq("user_id", worker.id).single()).data!;
  const day = 86_400_000;
  const referral = check(await db.from("referrals").insert({
    centre_code: "S12", person_id: person.id, person_ref: person.ref, person_name: person.name_en, department: "labour",
    scheme: "Welfare: Marriage assistance", need: "Marriage assistance application under the Board welfare scheme", status: "submitted",
    clock_start: new Date(Date.now() - 3 * day).toISOString(), sla_days: 15, due_at: new Date(Date.now() + 12 * day).toISOString(),
  }).select("id").single()).data!;
  check(await db.from("referral_events").insert({ referral_id: referral.id, action: "created", note: "Welfare: Marriage assistance", by_name: "Bathula Naveen Kumar", by_role: "facilitation" }));
  console.log("ready welfare referral");
}

// DEM-05: one counselling case for the worker's child, with the approved milestone template.
if (!check(await db.from("counselling_cases").select("id").limit(1)).data!.length) {
  const child = check(await db.from("household_members").select("id, ref, name").eq("person_id", own.id).eq("relation", "son").limit(1).maybeSingle()).data;
  if (child) {
    const rule = check(await db.from("config_versions").select("version, value").eq("key", "milestone").eq("status", "active").single()).data!;
    const made = check(await db.from("counselling_cases").insert({
      centre_code: "S12", member_id: child.id, person_id: own.id, member_ref: child.ref, member_name: child.name, worker_ref: own.ref,
      concern: "Guidance on courses after Class 10", template_version: rule.version, counsellor_name: "Yarlagadda Sowjanya",
    }).select("id").single()).data!;
    const value = rule.value as { steps: string[]; every_days: number };
    check(await db.from("milestones").insert(value.steps.map((title, i) => ({ case_id: made.id, position: i + 1, title, planned_on: inDays((i + 1) * value.every_days) }))));
    check(await db.from("case_events").insert({ case_id: made.id, action: "opened", by_name: "Yarlagadda Sowjanya" }));
    console.log("ready counselling case");
  }
}

// DEM-06: the starting knowledge sources, saved and published as the knowledge publisher.
const desk = createClient(url, process.env.SUPABASE_ANON_KEY!, { auth: { persistSession: false } });
check(await desk.auth.signInWithPassword({ email: emailFor("publisher"), password }));
await loadSources(async (name, args) => check(await desk.rpc(name, { p: args })).data);
await desk.auth.signOut({ scope: "local" });
console.log("ready knowledge sources");

// DEM-01: one worker in each Board registration state, and the first worker's renewal history.
const inDaysFrom = (n: number) => new Date(Date.now() + n * 86_400_000).toISOString().slice(0, 10);
const states = [
  { name_en: "Dasari Venkatesh", mobile: "9701234501", occupation: "Plumber", bocw_status: "not_registered", bocw_number: null, bocw_valid_until: null },
  { name_en: "Manda Lakshmi", mobile: "9701234502", occupation: "Helper", bocw_status: "applied", bocw_number: "AP/GNT/BOCW/APP-7731", bocw_valid_until: null },
  { name_en: "Kolli Ramesh", mobile: "9701234503", occupation: "Carpenter", bocw_status: "registered", bocw_number: "AP/GNT/BOCW/087412", bocw_valid_until: inDaysFrom(-60) },
  { name_en: "Pasupuleti Sarada", mobile: "9701234504", occupation: "Mason", bocw_status: "registered", bocw_number: "AP/GNT/BOCW/093220", bocw_valid_until: inDaysFrom(400) },
];
for (const s of states) {
  if (!check(await db.from("persons").select("id").eq("centre_code", "S12").eq("name_en", s.name_en)).data!.length) {
    check(await db.from("persons").insert({ centre_code: "S12", gender: "male", status: "verified", ...s }));
    console.log("ready", s.name_en);
  }
}
// Workers registered with the Board before ILAC.
for (const w of legacyWorkers(inDaysFrom)) {
  if (!check(await db.from("persons").select("id").eq("centre_code", "S12").eq("name_en", w.name_en)).data!.length) {
    check(await db.from("persons").insert(w));
    console.log("ready", w.name_en);
  }
}
const first = check(await db.from("persons").select("id, bocw_valid_until").eq("user_id", worker.id).single()).data!;
try {
  if (first.bocw_valid_until && !check(await db.from("bocw_renewals").select("id").eq("person_id", first.id)).data!.length) {
    const until = new Date(first.bocw_valid_until);
    const before = new Date(until); before.setFullYear(before.getFullYear() - 1);
    check(await db.from("bocw_renewals").insert({ person_id: first.id, reference: "RCT/GNT/2026/0412", previous_until: before.toISOString().slice(0, 10), valid_until: first.bocw_valid_until, by_name: "Kancharla Ravi Teja" }));
    console.log("ready renewal history");
  }
} catch (error) {
  // Needs: grant select, insert on public.bocw_renewals to service_role; (from 0011_bocw_visibility.sql)
  console.log("skipped renewal history:", (error as { message?: string }).message);
}

// A development plan follow-up for the counsellor, shown in their work queue.
const counsellor = ACCOUNTS.find((a) => a.role === "counsellor")!;
const planned = check(await db.from("persons").select("id").eq("user_id", worker.id).single()).data!;
if (!check(await db.from("plan_items").select("id").eq("person_id", planned.id).eq("owner", counsellor.en)).data!.length) {
  check(await db.from("plan_items").insert({ person_id: planned.id, goal: "Skill certificate as a mason", action: "Enrol for assessment", owner: counsellor.en, follow_up: inDays(7) }));
  console.log("ready development plan follow-up");
}
