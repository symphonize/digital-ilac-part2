import type { User } from "@/lib/session";

export type ScreenProps = { user: User; query: Record<string, string | undefined> };

export type PersonRow = { id: string; ref: string; name_en: string; name_te: string | null; mobile: string | null; occupation: string | null; status: string; created_at: string };

export type Person = PersonRow & {
  centre_code: string; gender: string | null; dob: string | null; address: string | null; experience_years: number | null;
  source: string; bocw_number: string | null; linked_to: string | null;
};

export type Record360 = {
  person: Person;
  members: { id: string; ref: string; name: string; relation: string; dob: string | null; gender: string | null; education: string | null; occupation: string | null; needs: string | null }[];
  documents: { kind: string; status: string }[];
  consents: { purpose: string; given: boolean; at: string }[];
  plan: { id: string; goal: string; action: string; owner: string; follow_up: string; status: string }[];
  history: { at: string; action: string; by: string | null; role: string | null; reason: string | null }[];
  open_cases: number;
  centre: { name_en: string; name_te: string } | null;
  corrections: { id: number; field: string; new_value: string; reason: string; status: string; decision_reason: string | null }[];
};

export type DuplicateCase = { id: number; score: number; reasons: string[]; status: string; decision_reason: string | null; decided_by: string | null; decided_at: string | null; new: Person; existing: Person };

export type ConfigVersion = {
  id: number; key: "intake" | "field"; version: number; status: string; value: { duplicate_threshold?: number; required: string[] };
  created_by_name: string | null; created_at: string; decided_by_name: string | null; decided_at: string | null; reason: string | null;
};

export type Worksite = { id: string; ref: string; name: string; employer: string; address: string; records: number };

type Entry = { ref: string; entry_mode: string; activity: string | null; worker_ref: string | null; workers_present: number | null; notes: string | null; captured_at: string; captured_by_name: string | null; status: string };
export type FieldRecord = Entry & { id: string; kind: string; worksite: string; received_at: string; resolution_reason: string | null; resolved_by_name: string | null; other: Entry | null };

export type Correction = { id: number; field: string; new_value: string; current: string | null; reason: string; name_en: string; name_te: string | null; ref: string };
