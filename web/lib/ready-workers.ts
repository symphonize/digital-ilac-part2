/** Five workers whose Form XXVII can be filled in one choice. Their Aadhaar numbers begin with 1, which no real Aadhaar does. */
import type { Member } from "./bocw-form";

export type ReadyWorker = { initial: Record<string, string>; family: Member[] };

const member = (name: string, relation: string, dob: string, aadhaar: string, share: string): Member => ({ name, relation, dob, aadhaar, nominee: share ? "yes" : "no", share });

type Row = [name: string, father: string, gender: string, dob: string, phone: string, aadhaar: string, religion: string, caste: string, subCaste: string, trade: string, village: string, door: string, account: string, family: Member[], employer: string, oldId: string];

const ROWS: Row[] = [
  ["Kota Ramu", "Kota Venkata Rao", "male", "1990-04-12", "9000011101", "100100100101", "Hindu", "BC-B", "Padmasali", "Mason", "Mangalagiri", "4-21", "32104623801",
    [member("Kota Padma", "spouse", "1993-02-10", "100100100201", "60"), member("Kota Sai", "son", "2014-07-05", "100100100301", "40")], "Sri Venkateswara Constructions", "ALOMGL1/2021/02101"],
  ["Shaik Mahaboob Basha", "Shaik Abdul Rahim", "male", "1987-09-23", "9000011102", "100100100102", "Muslim", "BC-E", "Sheik", "Painter", "Tadepalli", "7-114", "32104623802",
    [member("Shaik Ayesha", "spouse", "1991-11-18", "100100100202", "100"), member("Shaik Imran", "son", "2012-03-30", "100100100302", "")], "Amaravati Infra Works", "ALOMGL1/2020/01877"],
  ["Pilli Lakshmi Devi", "Pilli Narasimha Rao", "female", "1992-01-08", "9000011103", "100100100103", "Hindu", "SC", "Mala", "Helper", "Nidamarru", "2-68", "32104623803",
    [member("Pilli Srinu", "spouse", "1989-05-16", "100100100203", "50"), member("Pilli Divya", "daughter", "2013-10-02", "100100100303", "50")], "Sri Venkateswara Constructions", "ALOMGL1/2022/03012"],
  ["Vadde Nageswara Rao", "Vadde Subbaiah", "male", "1980-06-30", "9000011104", "100100100104", "Hindu", "BC-A", "Vadde", "Carpenter", "Penumaka", "9-3", "32104623804",
    [member("Vadde Sujatha", "spouse", "1984-08-21", "100100100204", "100"), member("Vadde Anil", "son", "2006-12-14", "100100100304", "")], "Capital City Builders", "ALOMGL1/2019/00945"],
  ["Jonnalagadda Saritha", "Jonnalagadda Prasad", "female", "1996-03-17", "9000011105", "100100100105", "Christian", "BC-C", "Christian", "Tile layer", "Atmakur", "11-52", "32104623805",
    [member("Jonnalagadda Ratnam", "mother", "1970-04-04", "100100100205", "100")], "Amaravati Infra Works", "ALOMGL1/2023/04188"],
];

export const READY_WORKERS: ReadyWorker[] = ROWS.map(([name, father, gender, dob, phone, aadhaar, religion, caste, subCaste, trade, village, door, account, family, employer, oldId]) => ({
  family,
  initial: {
    name, father_name: father, gender, dob, phone, aadhaar, religion, caste, sub_caste: subCaste, marital_status: family.some((m) => m.relation === "spouse") ? "married" : "unmarried",
    ifsc: "SBIN0001184", bank_name: "State Bank of India", branch: "Mangalagiri", account, account_again: account, account_name: name,
    state: "Andhra Pradesh", district: "Guntur", mandal: "Mangalagiri", village, door, ward: "5", landmark: "Near the panchayat office", town: "Mangalagiri", pincode: "522503",
    trade, training: "no", employer, organisation: "Capital Works Block C", work_district: "Guntur", work_mandal: "Mangalagiri", work_village: "Mandadam", work_door: "1-1", work_pincode: "522503",
    old_reg_id: oldId, old_reg_date: `${oldId.split("/")[1]}-06-15`, old_valid_until: "2027-03-31",
  },
}));
