/** Choices of Form XXVII. The English value is stored; the screen shows it in the chosen language. */
export const CHOICES = {
  gender: ["male", "female", "other"],
  religion: ["Hindu", "Muslim", "Christian", "Sikh", "Buddhist", "Jain", "Other"],
  caste: ["OC", "BC-A", "BC-B", "BC-C", "BC-D", "BC-E", "SC", "ST"],
  marital_status: ["married", "unmarried", "widowed", "divorced"],
  relation: ["spouse", "son", "daughter", "father", "mother", "brother", "sister", "other"],
  trade: ["Mason", "Helper", "Carpenter", "Painter", "Electrician", "Plumber", "Bar bender", "Centering worker", "Tile layer", "Welder", "Earth worker", "Other"],
  state: ["Andhra Pradesh", "Telangana", "Odisha", "Karnataka", "Tamil Nadu", "Chhattisgarh", "Bihar", "Uttar Pradesh", "West Bengal", "Jharkhand", "Other"],
  district: ["Alluri Sitharama Raju", "Anakapalli", "Anantapur", "Annamayya", "Bapatla", "Chittoor", "East Godavari", "Eluru", "Guntur", "Kakinada", "Konaseema", "Krishna", "Kurnool", "Nandyal", "NTR", "Palnadu", "Parvathipuram Manyam", "Prakasam", "SPSR Nellore", "Sri Sathya Sai", "Srikakulam", "Tirupati", "Visakhapatnam", "Vizianagaram", "West Godavari", "YSR Kadapa"],
  payment_mode: ["upi", "card", "netbanking"],
} as const;

export const choiceKey = (value: string) => `opt_${value.toLowerCase().replace(/[^a-z0-9]+/g, "_")}`;
export const choiceText = (labels: Record<string, string>, value: string | null | undefined) => (value ? labels[choiceKey(value)] ?? value : "—");

const CHOSEN = ["gender", "religion", "caste", "marital_status", "relation", "trade", "state", "district", "work_district", "training", "gramg_worker", "union_member", "payment_mode"];
/** A stored value as shown: choices are translated, typed text stays as typed. */
export const fieldText = (labels: Record<string, string>, field: string, value: string | null | undefined) => (CHOSEN.includes(field) ? choiceText(labels, value) : value || "—");

export const age = (dob: string) => {
  const b = new Date(dob), now = new Date();
  return now.getFullYear() - b.getFullYear() - (now < new Date(now.getFullYear(), b.getMonth(), b.getDate()) ? 1 : 0);
};
/** Years that may be paid for: one to five, and none past the sixtieth birthday. */
export const yearsFor = (dob: string | null | undefined) => Array.from({ length: Math.max(0, Math.min(5, 60 - (dob ? age(dob) : 18))) }, (_, i) => i + 1);
/** ₹50 once, and ₹12 for each year. A renewal pays the yearly part only. */
export const fee = (years: number, renewal = false) => (renewal ? 0 : 50) + 12 * years;

export type Application = {
  id: string; kind: "new" | "legacy" | "renewal"; worker_no: string; reg_no: string | null; person_id: string; status: string;
  years: number | null; amount: number; reg_date: string | null; valid_until: string | null; remarks: string | null; created_at: string;
};
export type ApplicationRow = Application & { name: string; phone: string | null; aadhaar: string | null; trade: string | null; employer: string | null; paid: boolean };
export type ApplicationList = { counts: Record<"registered" | "renewal_pending" | "pending" | "approved" | "returned" | "rejected" | "renewed", number>; rows: ApplicationRow[] };
export type Member = { name: string; relation: string; dob: string; aadhaar: string; nominee: "yes" | "no"; share: number | string | null };
export type FullApplication = Application & {
  form: Record<string, string> & { family?: Member[] };
  submitted_by_name: string | null; decided_by_name: string | null; decided_at: string | null;
  files: { kind: string; mime: string; file_name: string; content: string | null }[];
  payments: { txn: string; amount: number; mode: string; status: string; at: string }[];
};
export type BoardWorker = { id: string; ref: string; name_en: string; name_te: string | null; mobile: string | null; occupation: string | null; dob: string | null; age: number | null; bocw_number: string; bocw_status: string; bocw_valid_until: string | null; worker_no: string | null; open_application: boolean };
