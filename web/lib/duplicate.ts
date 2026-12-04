/** What check_duplicate answers. */
export type Holder = { person_id: string; ref: string; name: string; status: string; aadhaar: string; mobile: string; dob: string | null; place: string | null; application_id: string | null; application_no: string | null; application_status: string | null; reg_no: string | null; valid_until: string | null; remarks: string | null; photo: string | null };
export type Near = { person_id: string; ref: string; name: string; dob: string | null; mobile: string; place: string | null; same_mobile: boolean; same_dob: boolean; name_match: "same" | "similar" | "different" };
export type DuplicateCheck =
  | { result: "registered"; found: Holder; rejected: null }
  | { result: "other_centre"; found: { centre: string }; rejected: null }
  | { result: "possible"; found: Near[]; rejected: Rejected }
  | { result: "none"; found: Near[] | null; rejected: Rejected };
type Rejected = { application_no: string; remarks: string | null } | null;

/** The register pages the check can send the officer to. */
export type DuplicatePages = { record: string; application: string; correct: string; renew: string };
