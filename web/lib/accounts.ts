import type { Role } from "./roles";

export const CENTRES = [
  { code: "S12", name_en: "ILAC Mangalagiri", name_te: "ఐలాక్ మంగళగిరి", district: "Guntur" },
  { code: "S09", name_en: "ILAC Vijayawada", name_te: "ఐలాక్ విజయవాడ", district: "NTR" },
];

/** One sign-in account per role. Used by the sign-in page and by the account setup script. */
const LIST: { role: Role; en: string; te: string; centre: string; mobile?: string }[] = [
  { role: "admin", en: "Kollu Pavan Kumar", te: "కొల్లు పవన్ కుమార్", centre: "S12" },
  { role: "registration", en: "Kancharla Ravi Teja", te: "కంచర్ల రవితేజ", centre: "S12" },
  { role: "alo", en: "Vemuri Anil Kumar", te: "వేమూరి అనిల్ కుమార్", centre: "S12" },
  { role: "supervisor", en: "Madala Venkata Krishna", te: "మాదాల వెంకట కృష్ణ", centre: "S12" },
  { role: "facilitation", en: "Bathula Naveen Kumar", te: "బత్తుల నవీన్ కుమార్", centre: "S12" },
  { role: "department", en: "Peddinti Rajani", te: "పెద్దింటి రజని", centre: "S12" },
  { role: "district", en: "Kotha Ramakrishna", te: "కొత్త రామకృష్ణ", centre: "S12" },
  { role: "employment", en: "Thota Murali Mohan", te: "తోట మురళీ మోహన్", centre: "S12" },
  { role: "employer", en: "S. Suresh", te: "ఎస్. సురేష్", centre: "S12" },
  { role: "training", en: "Bandaru Uma Maheswari", te: "బండారు ఉమా మహేశ్వరి", centre: "S12" },
  { role: "counsellor", en: "Yarlagadda Sowjanya", te: "యార్లగడ్డ సౌజన్య", centre: "S12" },
  { role: "publisher", en: "Mandapati Sudheer", te: "మండపాటి సుధీర్", centre: "S12" },
  { role: "restricted", en: "Chintala Vijaya Lakshmi", te: "చింతల విజయ లక్ష్మి", centre: "S09" },
  { role: "worker", en: "Nalla Siva Kumar", te: "నల్లా శివ కుమార్", centre: "S12", mobile: "9848012345" },
];

/** `id` is the username. */
export const ACCOUNTS = LIST.map((a) => ({ ...a, id: a.role as string }));
export const isAccount = (v: unknown): v is string => ACCOUNTS.some((a) => a.id === v);
export const emailFor = (id: string) => `${id}@accounts.ilac.local`;
