/** Grievance categories and their kinds, as the codes inside a grievance number. */
export const CATEGORIES = { WM: ["MW", "PW", "ER", "PB"], IR: ["ID", "SL"], SS: ["BC", "PG", "EC", "MB"] } as const;

export type GrievanceEvent = { id: number; action: string; note: string | null; on_date: string | null; by_name: string | null; at: string };
export type Grievance = {
  id: string; ref: string; worker_name: string; father_name: string | null; mobile: string; village: string; mandal: string; district: string; uan: string | null;
  establishment: string; lin: string | null; estab_mandal: string; category: string; sub_category: string; amount: number | null; description: string;
  status: string; forwarded_to: string | null; meeting_on: string | null; conciliation_on: string | null; venue: string | null; due_on: string | null; created_at: string;
  events?: GrievanceEvent[];
};
export type Edit = { id: number; changes: Record<string, [string | null, string]>; remarks: string; by_name: string | null; at: string; name_en: string; name_te: string | null; bocw_number: string };
export type Mandal = { id: number; district: string; mandal: string; by_name: string | null; at: string };
export type EnrolReport = { trades: { label: string; total: number; valid: number; expired: number }[]; months: { label: string; new: number; legacy: number; renewal: number; approved: number }[] };
export type ChowkReport = { employers: number; workers: number; open_jobs: number; offers: number; joined: number; jobs: { job_role: string; employer: string | null; location: string | null; positions: number; wage: string | null; status: string }[] };
