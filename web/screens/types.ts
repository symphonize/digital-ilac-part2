import type { User } from "@/lib/session";

export type ScreenProps = { user: User; query: Record<string, string | undefined> };

export type PersonRow = { bocw_app?: BocwRef | null; id: string; ref: string; name_en: string; name_te: string | null; mobile: string | null; occupation: string | null; status: string; created_at: string; bocw_number: string | null; bocw_status: string; bocw_valid_until: string | null };

export type La01Signature = { name: string | null; role: string | null; at: string };
export type La01 = Partial<Record<"preferred_language" | "service_needs" | "assistance" | "notice_ref" | "notice_date" | "lawful_basis" | "missing" | "next_action" | "review_date" | "acknowledged_by" | "relationship", string>>
  & { prepared?: La01Signature; verified?: La01Signature };
export type BocwRef = { id: string; worker_no: string; reg_no: string | null; status: string; kind: string };

export type Person = PersonRow & {
  la01: La01;
  bocw_status: string; bocw_valid_until: string | null; centre_code: string; gender: string | null; dob: string | null; address: string | null; experience_years: number | null;
  source: string; bocw_number: string | null; linked_to: string | null; extra?: Record<string, string>;
};

export type Record360 = {
  bocw_app: BocwRef | null;
  person: Person;
  members: { id: string; ref: string; name: string; relation: string; dob: string | null; gender: string | null; education: string | null; occupation: string | null; needs: string | null; service_requested: string | null; next_action: string | null; study?: Record<string, string> }[];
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
  id: number; key: "intake" | "field" | "referral" | "trip" | "milestone" | "report" | "readiness" | "closure"; version: number; status: string;
  value: { duplicate_threshold?: number; sla_days?: number; approval_required?: boolean; escort_required?: boolean; steps?: string[]; every_days?: number; metrics?: string[]; filters?: string[]; required: string[]; extra?: { key: string; label_en: string; label_te: string; required: boolean }[]; enabled?: boolean; roles?: string[] };
  created_by_name: string | null; created_at: string; decided_by_name: string | null; decided_at: string | null; reason: string | null;
};

export type Worksite = { id: string; ref: string; name: string; employer: string; address: string; records: number };

type Entry = { ref: string; entry_mode: string; activity: string | null; worker_ref: string | null; workers_present: number | null; notes: string | null; captured_at: string; captured_by_name: string | null; status: string };
export type FieldRecord = Entry & { id: string; kind: string; worksite: string; employer: string; lat?: string | null; lng?: string | null; has_image?: boolean; received_at: string; resolution_reason: string | null; resolved_by_name: string | null; other: Entry | null };

export type Correction = { id: number; field: string; new_value: string; current: string | null; reason: string; name_en: string; name_te: string | null; ref: string };

export type Referral = {
  id: string; ref: string; person_ref: string; person_name: string; department: string; scheme: string; need: string; channel: string; status: string;
  clock_start: string; sla_days: number; due_at: string; overdue: boolean; days_left: number; age_days: number;
  ack_reference: string | null; acknowledged_at: string | null; deficiency: string | null; resubmission: string | null;
  dispatch_method: string | null; dispatch_reference: string | null; outcome: string | null; outcome_note: string | null; outcome_evidence: string | null;
  closure_evidence: string | null; escalated_at: string | null; escalation_reason: string | null; follow_up_owner: string | null; follow_up_note: string | null;
  events?: { id: number; at: string; action: string; note: string | null; by_name: string | null; by_role: string | null }[];
};
export type ServiceRequest = { id: string; ref: string; kind: string; details: string; status: string; response: string | null; created_at: string; name_en: string; name_te: string | null; person_ref: string; member_id: string | null; member_name: string | null; member_relation: string | null; scheme: string | null };
export type Activity = { id: number; at: string; action: string; by: string | null; role: string | null; reason: string | null };
export type Account = { role: string; name_en: string; name_te: string; centre: string; active: boolean };
export type PlanRow = { id: string; person_id: string; goal: string; action: string; owner: string; follow_up: string; name_en: string; name_te: string | null };

export type Candidate = { id: string; ref: string; name_en: string; name_te: string | null; occupation: string | null };
export type Employer = { id: string; ref: string; name: string; contact: string; mobile: string | null; industry: string; verified: boolean };
export type Vacancy = { id: string; ref: string; employer: string; worksite: string | null; job_role: string; skills: string | null; wage: string; location: string; positions: number; filled: number; status: string; wage_amount: number | null; wage_period: string | null };
export type Offer = { id: string; ref: string; event_id: string | null; person_ref: string; person_name: string; status: string; note: string | null; joined_on: string | null; joining_evidence: string | null; job_role: string; wage: string; location: string; vacancy: string; employer: string; event: string | null; accepted_at: string | null; wage_amount: number | null; wage_period: string | null };
export type JobEvent = { id: string; ref: string; name: string; held_on: string; venue: string; capacity: number; registrations: { person_id: string; person_ref: string; person_name: string; token: number }[]; offers: number; accepted: number; joined: number };
export type Enrolment = { id: string; person_id: string; person_ref: string; person_name: string; consent_by: string; status: string };
export type Batch = { id: string; ref: string; title: string; provider: string; worksite: string | null; starts_on: string; capacity: number; enrolments: Enrolment[] };
export type Trip = {
  id: string; ref: string; batch: string; purpose: string; trip_date: string; vehicle_number: string; seats: number; driver_name: string; licence_until: string; fitness_until: string; escort_name: string | null;
  status: string; config_version: number; decided_by_name: string | null; decision_reason: string | null; odometer_out: number | null; odometer_in: number | null;
  destination: string | null; route: string | null; stops: string | null; planned_departure: string | null; planned_return: string | null; departed_at: string | null; arrived_at: string | null; completed_at: string | null;
  driver_contact: string | null; escort_contact: string | null; receiving_officer: string | null; received_by: string | null; readiness_ref: string | null; briefing: string | null; emergency_contact: string | null; handover_note: string | null; verified_by: string | null;
  passengers: { person_id: string; person_ref: string; person_name: string; outward: string; back: string; back_note: string | null; handed_over?: boolean; ack_ref?: string | null }[];
};

export type HouseholdExtra = {
  baseline: { housing: string; ration_card: string; income_band: string; native_district: string; earning_members: number; school_age_children: number; bank_account: boolean; by_name: string | null; at: string } | null;
  renewals: { id: number; reference: string; valid_until: string; by_name: string | null; at: string }[];
};
export type Dependent = { mobile_last4: string | null; id: string; ref: string; name: string; relation: string; dob: string | null; education: string | null; needs: string | null; worker_ref: string; worker_name: string; case_id: string | null };
export type FollowUp = { worker_ref: string; plan: string | null; beneficiary: string | null; escalation: string | null; id: string; person_id: string; ref: string; name_en: string; name_te: string | null; goal: string; action: string; follow_up: string; overdue: boolean };
export type DocFile = { kind: string; mime: string; file_name: string; source: string; at: string; by_name: string | null };
export type Payment = { id: string; ref: string; purpose: string; amount: number; mode: string; reference: string; by_name: string | null; at: string };
export type Appointment = { id: string; kind: string; starts_at: string; venue: string; status: string; mode?: string; mentor?: string | null; discussed?: string | null; advice?: string | null; follow_up_on?: string | null };
export type CaseReferral = {
  id: string; kind: string; institution: string; programme: string; reason: string; status: string; evidence: string | null; created_at: string;
  scheme: string | null; institution_verified_on: string | null; deadline: string | null; application_ref: string | null; receipt_ref: string | null;
  has_file?: boolean; verified_by: string | null; verified_at: string | null; verify_note: string | null;
  pathway: string | null; details: Record<string, string> | null; eligibility: string; eligibility_note: string | null; documents_needed: string[]; documents_received: string[]; decision_on: string | null; decision_note: string | null;
  validation: string; submitted_at: string | null; applied_on: string | null; sanctioned_on: string | null; received_on: string | null;
};
export type Outcome = { id: string; case_ref: string; case_id: string; member_ref: string; worker_ref: string; kind: string; institution: string; programme: string; scheme: string | null; status: string; application_ref: string | null; receipt_ref: string | null; evidence: string | null; has_file: boolean; verified_by: string | null; verified_at: string | null; updated_at: string; validation: string; verify_note: string | null; submitted_at: string | null };
export type CounsellingRequest = { member_id: string; opened_at: string; appointment_id: string | null; venue: string | null; mentor: string | null; attended: number; missed: number; id: string; ref: string; member_name: string; member_ref: string; worker_ref: string; counsellor_name: string | null; status: string; next_session: string | null };
export type Timeline = { ref: string; member_name: string; member_ref: string; worker_ref: string; status: string; items: { at: string; kind: string; code: string; title: string | null; by_name: string | null }[] };
export type Monitor = {
  cases: { id: string; ref: string; member_ref: string; worker_ref: string; centre: string; status: string; member_name: string | null; counsellor: string | null }[];
  overdue: { case_id: string; ref: string; centre: string; title: string; due: string; status: string; responsible: string | null }[];
  unresolved: { case_id: string; ref: string; centre: string; title: string; kind: string; status: string; validation: string; due: string | null; late: boolean | null }[];
  closures: { case_id: string; ref: string; centre: string; counsellor: string | null }[];
};
export type RecordDetail = {
  welfare: { ref: string; centre: string; scheme: string; department: string; status: string; raised: string; due: string } | null;
  cases: { ref: string; member_ref: string; worker_ref: string; centre: string; status: string; opened: string; sessions: number;
    referrals: { kind: string; institution: string; programme: string; status: string; validation: string; applied_on: string | null; verified_at: string | null }[];
    actions: { title: string; status: string; due: string }[] }[];
};
export type DependentHistory = { person_id: string; name: string; ref: string; study: Record<string, string>; occupation: string | null; education: string | null; needs: string | null; dob: string | null; relation: string; cases: { ref: string; status: string; opened: string; closed: string | null; outcome: string | null; counsellor: string | null; education_stage: string | null; sessions: number; referrals: { programme: string; institution: string; status: string }[] }[] };
export type ClosableCase = { id: string; ref: string; member_ref: string; planned_at: string | null };
export type ClosureSummary = { referrals: string[]; milestones: string[]; mandatory: number; unverified: string[]; awaiting: number; followups: string[] };
export type DuplicateNotes = { elsewhere: { ref: string; name: string; aadhaar: string; centre: string; at: string }[]; reports: { id: number; ref: string; name: string; reason: string; by_name: string | null; at: string }[]; reasons: Record<string, string> };
export type CaseAction = { ref: string; worker_ref: string; centre: string; action: string; due: string; overdue: boolean; status: string };
export type Case = {
  member_dob: string | null; counsellor_name: string | null; requested_by: string | null; guardian_name: string | null; guardian_relation: string | null; guardian_ack_by: string | null; guardian_ack_on: string | null;
  preferred_route: string | null; support_needs: string | null; follow_up_officer: string | null;
  financial_constraints: string | null; career_aspirations: string | null; iecp_pathway: string | null; iecp_institution: string | null; iecp_course: string | null; iecp_assistance: string | null; iecp_responsible: string | null; target_date: string | null; termination_reason: string | null;
  education_stage: string | null; aspirations: string | null; challenges: string | null; risk: string | null; age_verified: boolean; intake_at: string | null;
  pathway_options: string | null; learner_choice: string | null; review_due: string | null; reviewed_at: string | null; review_note: string | null;
  id: string; ref: string; member_ref: string; member_name: string; worker_ref: string; concern: string; status: string; template_version: number;
  assessment: string | null; interests: string | null; education_goal: string | null; vocational_goal: string | null; career_plan: string | null; planned_at: string | null;
  outcome: string | null; outcome_note: string | null; closed_at: string | null;
  notes: { id: number; note: string; by_name: string | null; at: string }[];
  referrals: CaseReferral[];
  milestones: { id: string; position: number; title: string; planned_on: string; status: string; achieved_on: string | null; note: string | null; follow_up: string | null; institution: string | null; responsible: string | null; acknowledged_by: string | null; evidence: string | null; next_action: string | null; category: string; review_on: string | null; original_on: string | null; mandatory: boolean; history: { from: string; to: string; reason: string; by: string; at: string }[] }[];
  appointments: Appointment[];
  events: { id: number; at: string; action: string; by_name: string | null }[];
};
export type Measure = { metric: string; numerator: number; denominator: number; rows: { ref: string; centre: string; status: string; counted: boolean }[] };
export type Report = { centres: string[]; metrics: string[]; filters: string[]; version: number; available: { code: string; name_en: string; name_te: string }[] };

export type Passage = { id: string; reference: string; title_en: string; title_te: string | null; version: number; section: string; effective_date: string; valid_until: string | null; district?: string | null; body_en: string; body_te: string | null; superseded: boolean; current_version: number };
export type Source = {
  id: string; reference: string; title_en: string; title_te: string | null; route_en: string; audience: string[]; centre_code: string | null; district: string | null; status: string; withdrawn_reason: string | null;
  versions: { id: string; version: number; effective_date: string; valid_until: string | null; change_note: string; status: string; by_name: string | null; created_at: string; passages: { id: string; section: string; body_en: string; body_te: string | null }[] }[];
};
export type SecurityEvent = { id: number; ref: string; at: string; by_name: string | null; role: string | null; kind: string; detail: string | null };
export type AdminAccounts = { centres: { code: string; name_en: string; name_te: string; district: string }[]; accounts: { id: string; role: string; name_en: string; name_te: string; centre: string; active: boolean; assistant: boolean; self: boolean }[] };
export type RecoveryStatus = { as_of: string; counts: { table: string; rows: number }[]; runs: { id: number; at: string; build: string; source: string; ok: boolean; tables: { table: string; rows: number; restored: number; match: boolean }[] }[] };
