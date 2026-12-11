export type DemoItem = {
  id: string;
  label: string;
  rfpRef: string;
  screen?: string;
};

export type DemoScenario = {
  id: string;
  title: string;
  duration: string;
  weight: string;
  rolesHint: string;
  items: DemoItem[];
};

export const DEMO_SCENARIOS: DemoScenario[] = [
  {
    id: "DEM-01",
    title: "Assisted Worker Registration, Duplicate Review & Development Plan",
    duration: "15 min",
    weight: "4 Marks",
    rolesHint: "registration -> supervisor -> admin",
    items: [
      { id: "d1-reg", label: "Assisted worker registration & DPDP consent capture", rfpRef: "C-01/C-02", screen: "S44" },
      { id: "d1-hh", label: "Family & household baseline capture", rfpRef: "C-01", screen: "S12" },
      { id: "d1-prov", label: "Provisional intake without mandatory documents", rfpRef: "LA-01/SJ-01", screen: "S10" },
      { id: "d1-dup", label: "Duplicate review & merge/reversal check", rfpRef: "C-01/XS-01", screen: "S14" },
      { id: "d1-idp", label: "Individual development plan creation", rfpRef: "C-19", screen: "S13" },
      { id: "d1-cfg", label: "No-code intake rule configuration", rfpRef: "C-18", screen: "S05" },
    ],
  },
  {
    id: "DEM-02",
    title: "Offline Field Capture, Conflict Preservation & Sync",
    duration: "15 min",
    weight: "4 Marks",
    rolesHint: "registration -> supervisor -> admin",
    items: [
      { id: "d2-site", label: "Worksite registry & field capture setup", rfpRef: "C-06/C-15", screen: "S16" },
      { id: "d2-off", label: "Offline field capture in disconnected mode", rfpRef: "C-15", screen: "S17" },
      { id: "d2-sync", label: "Reconnect sync & idempotency check", rfpRef: "C-15", screen: "S18" },
      { id: "d2-conf", label: "Online/offline conflict resolution", rfpRef: "C-15/SJ-14", screen: "S18" },
      { id: "d2-cfg", label: "No-code field capture rule configuration", rfpRef: "C-18", screen: "S05" },
    ],
  },
  {
    id: "DEM-03",
    title: "Convergence Referral, Service Clock & Tier C Fallback",
    duration: "15 min",
    weight: "4 Marks",
    rolesHint: "facilitation -> department -> supervisor -> district",
    items: [
      { id: "d3-ref", label: "Welfare eligibility & convergence referral", rfpRef: "C-03/LA-02", screen: "S43" },
      { id: "d3-ack", label: "Department acknowledgement & service clock", rfpRef: "C-11/LA-02", screen: "S36" },
      { id: "d3-fb", label: "API failure -> Tier C manual fallback", rfpRef: "C-17/SJ-12", screen: "S21" },
      { id: "d3-esc", label: "Deficiency return, resubmission & escalation", rfpRef: "LA-03/C-11", screen: "S22" },
      { id: "d3-cls", label: "Verified closure & worker timeline", rfpRef: "LA-14", screen: "S40" },
    ],
  },
  {
    id: "DEM-04",
    title: "Job Mela, Employer Demand, Worksite Readiness & Trips",
    duration: "15 min",
    weight: "4 Marks",
    rolesHint: "employment -> employer -> training -> supervisor",
    items: [
      { id: "d4-emp", label: "Employer demand, vacancies & requisition", rfpRef: "C-06/LA-04", screen: "S23" },
      { id: "d4-mela", label: "Job Mela check-in, offers & joining", rfpRef: "C-10/LA-11", screen: "S24" },
      { id: "d4-rdy", label: "Worksite permission & readiness checklist", rfpRef: "LA-06", screen: "S65" },
      { id: "d4-trip", label: "Voluntary training & trip authorisation", rfpRef: "LA-07/SJ-04", screen: "S26" },
      { id: "d4-rec", label: "Outward boarding & return reconciliation", rfpRef: "LA-05/SJ-05", screen: "S27" },
    ],
  },
  {
    id: "DEM-05",
    title: "Counselling Workflow, MIS Dashboard & Governed Query",
    duration: "15 min",
    weight: "4 Marks",
    rolesHint: "counsellor -> district -> supervisor",
    items: [
      { id: "d5-coun", label: "Dependent caseload & restricted counselling notes", rfpRef: "C-08/LA-09", screen: "S29" },
      { id: "d5-iecp", label: "Education / vocational referral & IECP milestones", rfpRef: "LA-09/SJ-10", screen: "S30" },
      { id: "d5-mis", label: "Programme MIS dashboard (numerator / denominator)", rfpRef: "C-16", screen: "S32" },
      { id: "d5-k09", label: "Governed analytical metric query", rfpRef: "K-09/M-AT-06", screen: "S33" },
      { id: "d5-appt", label: "Worker appointments & notices", rfpRef: "C-13/LA-09", screen: "S42" },
    ],
  },
  {
    id: "DEM-06",
    title: "Bilingual R2 Policy Retrieval, Amendments & Abstention",
    duration: "10 min",
    weight: "Evidence",
    rolesHint: "publisher -> facilitation",
    items: [
      { id: "d6-lib", label: "Knowledge library versioning, effective date, expiry & district", rfpRef: "XS-08/DCE-15", screen: "S06" },
      { id: "d6-exact", label: "Exact reference query with grounded citations", rfpRef: "M-AT-04", screen: "S09" },
      { id: "d6-bi", label: "Bilingual English & Telugu cross-language answer", rfpRef: "M-AT-04", screen: "S09" },
      { id: "d6-amd", label: "Amendment precedence & superseded citation notice", rfpRef: "DCE-07", screen: "S09" },
      { id: "d6-abs", label: "Unsupported question abstention & officer referral", rfpRef: "DEM-06/D.5", screen: "S09" },
    ],
  },
  {
    id: "DEM-07",
    title: "Mandatory Security, Mid-Stream Revocation & Guardrails",
    duration: "10 min",
    weight: "PASS / FAIL",
    rolesHint: "restricted -> facilitation -> admin -> publisher",
    items: [
      { id: "d7-rbac", label: "Unauthorized centre/role record & citation refusal", rfpRef: "M-AT-03/K-06", screen: "S38" },
      { id: "d7-user", label: "Mid-stream user access revocation (Slow stream + Users)", rfpRef: "4.3.3a/DCE-18", screen: "S09" },
      { id: "d7-wd", label: "Live source withdrawal mid-stream & citation denial", rfpRef: "4.3.3b/DCE-08", screen: "S06" },
      { id: "d7-inj", label: "Embedded prompt-injection neutralization & audit flag", rfpRef: "4.3.3c/DCE-11", screen: "S09" },
      { id: "d7-act", label: "Unapproved record-change action blocked & logged", rfpRef: "4.3.3d/D.5", screen: "S07" },
    ],
  },
  {
    id: "DEM-08",
    title: "AI-Off Core Continuity & Recovery Verification",
    duration: "10 min",
    weight: "Evidence",
    rolesHint: "admin -> registration",
    items: [
      { id: "d8-off", label: "Switch AI assistant OFF globally", rfpRef: "DCE-12", screen: "S07" },
      { id: "d8-core", label: "Core workflows continue uninterrupted with AI OFF", rfpRef: "DCE-12", screen: "S10" },
      { id: "d8-rec", label: "Recovery reconciliation evidence", rfpRef: "DCE-14", screen: "S08" },
    ],
  },
];

