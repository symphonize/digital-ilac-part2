// Creates (or updates) the centres and the 13 sign-in accounts. Safe to run again.
import { createClient } from "@supabase/supabase-js";
import { ACCOUNTS, CENTRES, emailFor } from "../lib/accounts.ts";

const { SUPABASE_URL: url, SUPABASE_SERVICE_ROLE_KEY: key, QUICK_SIGNIN_PASSWORD: password } = process.env;
if (!url || !key || !password || password.length < 16) {
  throw new Error("Set SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY and a QUICK_SIGNIN_PASSWORD of at least 16 characters in .env.local");
}
const db = createClient(url, key, { auth: { persistSession: false } });
const check = <T extends { error: unknown }>(r: T) => { if (r.error) throw r.error; return r; };

check(await db.from("centres").upsert(CENTRES));
const existing = check(await db.auth.admin.listUsers({ perPage: 1000 })).data.users;
for (const a of ACCOUNTS) {
  const email = emailFor(a.role);
  const found = existing.find((u) => u.email === email);
  const user = found
    ? check(await db.auth.admin.updateUserById(found.id, { password })).data.user
    : check(await db.auth.admin.createUser({ email, password, email_confirm: true })).data.user;
  const district = CENTRES.find((c) => c.code === a.centre)!.district;
  check(await db.from("profiles").upsert({ id: user!.id, role: a.role, name_en: a.en, name_te: a.te, centre_code: a.centre, district }));
  console.log("ready", a.role);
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
