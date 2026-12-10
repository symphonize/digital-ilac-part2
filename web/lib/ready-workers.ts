/**
 * Workers whose Form XXVII can be filled in one choice: two the register already knows (one registered, one whose
 * application was rejected) and three new ones, each replaced after it has been sent. Their Aadhaar numbers begin
 * with 1, which no real Aadhaar does.
 */
import type { Member } from "./bocw-form";

export type ReadyWorker = { initial: Record<string, string>; family: Member[]; known?: "registered" | "rejected" };

const member = (name: string, relation: string, dob: string, aadhaar: string, share: string): Member => ({ name, relation, dob, aadhaar, nominee: share ? "yes" : "no", share });

type Row = [name: string, father: string, gender: string, dob: string, phone: string, aadhaar: string, religion: string, caste: string, subCaste: string, trade: string, village: string, door: string, account: string, family: Member[], employer: string, oldId: string];

function worker([name, father, gender, dob, phone, aadhaar, religion, caste, subCaste, trade, village, door, account, family, employer, oldId]: Row, known?: ReadyWorker["known"]): ReadyWorker {
  return {
    known,
    family,
    initial: {
      name, father_name: father, gender, dob, phone, aadhaar, religion, caste, sub_caste: subCaste, marital_status: family.some((m) => m.relation === "spouse") ? "married" : "unmarried",
      ifsc: "SBIN0001184", bank_name: "State Bank of India", branch: "Mangalagiri", account, account_again: account, account_name: name,
      state: "Andhra Pradesh", district: "Guntur", mandal: "Mangalagiri", village, door, ward: "5", landmark: "Near the panchayat office", town: "Mangalagiri", pincode: "522503",
      trade, training: "no", employer, organisation: "Capital Works Block C", work_district: "Guntur", work_mandal: "Mangalagiri", work_village: "Mandadam", work_door: "1-1", work_pincode: "522503",
      old_reg_id: oldId, old_reg_date: `${oldId.split("/")[1]}-06-15`, old_valid_until: "2027-03-31",
    },
  };
}

export const KNOWN_WORKERS: ReadyWorker[] = [
  worker(["Kota Ramu", "Kota Venkata Rao", "male", "1990-04-12", "9000011101", "100100100101", "Hindu", "BC-B", "Padmasali", "Mason", "Mangalagiri", "4-21", "32104623801",
    [member("Kota Padma", "spouse", "1993-02-10", "100100100201", "60"), member("Kota Sai", "son", "2014-07-05", "100100100301", "40")], "Sri Venkateswara Constructions", "ALOMGL1/2021/02101"], "registered"),
  worker(["Shaik Mahaboob Basha", "Shaik Abdul Rahim", "male", "1987-09-23", "9000011102", "100100100102", "Muslim", "BC-E", "Sheik", "Painter", "Tadepalli", "7-114", "32104623802",
    [member("Shaik Ayesha", "spouse", "1991-11-18", "100100100202", "100"), member("Shaik Imran", "son", "2012-03-30", "100100100302", "")], "Amaravati Infra Works", "ALOMGL1/2020/01877"], "rejected"),
];

const SURNAMES = ["Alla", "Bandaru", "Chilaka", "Dasari", "Eluri", "Gade", "Ganta", "Gorantla", "Inturi", "Jasti", "Kakani", "Kommineni", "Lingam", "Maddineni", "Mandava", "Muppalla", "Nandipati", "Nimmagadda", "Paladugu", "Pasupuleti", "Ravipati", "Sunkara", "Tammineni", "Vallabhaneni", "Yarlagadda"];
const MEN = ["Anjaiah", "Bhaskar", "Chandrasekhar", "Durga Prasad", "Eswara Rao", "Gopi Krishna", "Hanumantha Rao", "Jagadeesh", "Kondaiah", "Lakshmana", "Mohan Babu", "Narasimha", "Prabhakar", "Rambabu", "Satyanarayana", "Tirupathaiah", "Veeraiah", "Yedukondalu"];
const WOMEN = ["Anasuya", "Bhavani", "Chittemma", "Dhanalakshmi", "Eswaramma", "Gangamma", "Hymavathi", "Jhansi", "Kumari", "Mangamma", "Nagamani", "Padmavathi", "Ratnamma", "Sujatha", "Swarupa", "Vijaya"];
const TRADES = ["Mason", "Painter", "Carpenter", "Helper", "Tile layer"];
const PLACES = ["Mangalagiri", "Tadepalli", "Nidamarru", "Penumaka", "Atmakur", "Undavalli"];
const EMPLOYERS = ["Sri Venkateswara Constructions", "Amaravati Infra Works", "Capital City Builders"];
const PEOPLE = [["Hindu", "BC-A", "Vadde"], ["Hindu", "BC-B", "Padmasali"], ["Hindu", "SC", "Mala"], ["Christian", "BC-C", "Christian"], ["Muslim", "BC-E", "Sheik"]];

const pick = <T,>(list: T[]) => list[Math.floor(Math.random() * list.length)];
const digits = (n: number) => Array.from({ length: n }, () => Math.floor(Math.random() * 10)).join("");
const born = (from: number, to: number) => `${from + Math.floor(Math.random() * (to - from + 1))}-${String(1 + Math.floor(Math.random() * 12)).padStart(2, "0")}-${String(1 + Math.floor(Math.random() * 28)).padStart(2, "0")}`;

/** A worker not seen before: a new name, mobile number and Aadhaar number each time. */
export function newWorker(): ReadyWorker {
  const man = Math.random() < 0.6;
  const surname = pick(SURNAMES);
  const first = pick(man ? MEN : WOMEN);
  const name = `${surname} ${first}`;
  const [religion, caste, subCaste] = pick(PEOPLE);
  const aadhaar = () => `1${digits(11)}`;
  const family = [
    member(`${surname} ${pick(man ? WOMEN : MEN)}`, "spouse", born(1980, 1998), aadhaar(), "60"),
    member(`${surname} ${pick(["Sai", "Divya", "Karthik", "Harika", "Teja", "Anu"])}`, pick(["son", "daughter"]), born(2010, 2019), aadhaar(), "40"),
  ];
  return worker([name, `${surname} ${pick(MEN)}`, man ? "male" : "female", born(1976, 2001), `90000${digits(5)}`, aadhaar(), religion, caste, subCaste, pick(TRADES), pick(PLACES), `${1 + Math.floor(Math.random() * 12)}-${1 + Math.floor(Math.random() * 150)}`,
    `32${digits(9)}`, family, pick(EMPLOYERS), `ALOMGL1/20${19 + Math.floor(Math.random() * 5)}/${digits(5)}`]);
}

const KEPT = "ilac-ready-workers";
const SENT = "ilac-ready-sent";
const stored = <T,>(key: string, otherwise: T): T => {
  try { return (JSON.parse(localStorage.getItem(key) ?? "null") as T) ?? otherwise; } catch { return otherwise; }
};

/** The three new workers on offer in this browser. One that has been sent gives its place to another. */
export function freshWorkers(): ReadyWorker[] {
  const sent = stored<string[]>(SENT, []);
  const list = stored<ReadyWorker[]>(KEPT, []).filter((w) => !sent.includes(w.initial.aadhaar));
  // No two on offer share a surname or a given name, so they are told apart at a glance.
  const parts = (w: ReadyWorker) => w.initial.name.split(" ");
  while (list.length < 3) {
    const next = newWorker();
    if (!list.some((w) => parts(w).some((x) => parts(next).includes(x)))) list.push(next);
  }
  try { localStorage.setItem(KEPT, JSON.stringify(list.slice(0, 3))); localStorage.removeItem(SENT); } catch { /* storage may be blocked: new names each visit */ }
  return list.slice(0, 3);
}

/** Called when an application filled from a ready worker is sent or saved on the device. */
export function usedWorker(aadhaar: string) {
  try { localStorage.setItem(SENT, JSON.stringify([...stored<string[]>(SENT, []), aadhaar])); } catch { /* storage may be blocked */ }
}
