export type DemoItem = {
  id: string;
  label: string;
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
      { id: "d1-reg", label: "Assisted worker registration & DPDP consent capture", screen: "S44" },
      { id: "d1-hh", label: "Family & household baseline capture", screen: "S12" },
      { id: "d1-prov", label: "Provisional intake without mandatory documents", screen: "S10" },
      { id: "d1-dup", label: "Duplicate review & merge/reversal check", screen: "S14" },
      { id: "d1-idp", label: "Individual development plan creation", screen: "S13" },
      { id: "d1-cfg", label: "No-code intake rule configuration", screen: "S05" },
    ],
  },
  {
    id: "DEM-02",
    title: "Offline Field Capture, Conflict Preservation & Sync",
    duration: "15 min",
    weight: "4 Marks",
    rolesHint: "registration -> supervisor -> worker",
    items: [
      { id: "d2-site", label: "Worksite registry & field capture setup", screen: "S16" },
      { id: "d2-off", label: "Offline field capture in disconnected mode", screen: "S17" },
      { id: "d2-sync", label: "Reconnect sync & idempotency check", screen: "S18" },
      { id: "d2-conf", label: "Online/offline conflict resolution", screen: "S18" },
      { id: "d2-card", label: "Worker profile with QR & Labour e-Card", screen: "S39" },
    ],
  },
  {
    id: "DEM-03",
    title: "Convergence Referral, Service Clock & Tier C Fallback",
    duration: "15 min",
    weight: "4 Marks",
    rolesHint: "facilitation -> department -> supervisor -> district",
    items: [
      { id: "d3-ref", label: "Welfare eligibility & convergence referral", screen: "S43" },
      { id: "d3-ack", label: "Department acknowledgement & service clock", screen: "S36" },
      { id: "d3-fb", label: "API failure -> Tier C manual fallback", screen: "S21" },
      { id: "d3-esc", label: "Deficiency return, resubmission & escalation", screen: "S22" },
      { id: "d3-cls", label: "Verified closure & worker timeline", screen: "S40" },
    ],
  },
  {
    id: "DEM-04",
    title: "Job Mela, Employer Demand, Worksite Readiness & Trips",
    duration: "15 min",
    weight: "4 Marks",
    rolesHint: "employment -> employer -> training -> supervisor",
    items: [
      { id: "d4-emp", label: "Employer demand, vacancies & requisition", screen: "S23" },
      { id: "d4-mela", label: "Job Mela check-in, offers & joining", screen: "S24" },
      { id: "d4-rdy", label: "Worksite permission & readiness checklist", screen: "S65" },
      { id: "d4-trip", label: "Voluntary training & trip authorisation", screen: "S26" },
      { id: "d4-rec", label: "Outward boarding & return reconciliation", screen: "S27" },
    ],
  },
  {
    id: "DEM-05",
    title: "Counselling Workflow, MIS Dashboard & Governed Query",
    duration: "15 min",
    weight: "4 Marks",
    rolesHint: "counsellor -> district -> supervisor",
    items: [
      { id: "d5-coun", label: "Dependent caseload & restricted counselling notes", screen: "S29" },
      { id: "d5-iecp", label: "Education / vocational referral & IECP milestones", screen: "S30" },
      { id: "d5-mis", label: "Programme MIS dashboard (numerator / denominator)", screen: "S32" },
      { id: "d5-k09", label: "Governed analytical metric query", screen: "S33" },
      { id: "d5-appt", label: "Worker appointments & notices", screen: "S42" },
    ],
  },
  {
    id: "DEM-06",
    title: "Bilingual R2 Policy Retrieval, Amendments & Abstention",
    duration: "10 min",
    weight: "Evidence",
    rolesHint: "publisher -> facilitation",
    items: [
      { id: "d6-lib", label: "Knowledge library versioning, effective date, expiry & district", screen: "S06" },
      { id: "d6-exact", label: "Exact reference query with grounded citations", screen: "S09" },
      { id: "d6-bi", label: "Bilingual English & Telugu cross-language answer", screen: "S09" },
      { id: "d6-amd", label: "Amendment precedence & superseded citation notice", screen: "S09" },
      { id: "d6-abs", label: "Unsupported question abstention & officer referral", screen: "S09" },
    ],
  },
  {
    id: "DEM-07",
    title: "Mandatory Security, Mid-Stream Revocation & Guardrails",
    duration: "10 min",
    weight: "PASS / FAIL",
    rolesHint: "restricted -> facilitation -> admin -> publisher",
    items: [
      { id: "d7-rbac", label: "Unauthorized centre/role record & citation refusal", screen: "S38" },
      { id: "d7-user", label: "Mid-stream user access revocation (Slow stream + S04)", screen: "S09" },
      { id: "d7-wd", label: "Live source withdrawal mid-stream & citation denial", screen: "S06" },
      { id: "d7-inj", label: "Embedded prompt-injection neutralization & audit flag", screen: "S09" },
      { id: "d7-act", label: "Unapproved record-change action blocked & logged", screen: "S07" },
    ],
  },
  {
    id: "DEM-08",
    title: "AI-Off Core Continuity & Recovery Verification",
    duration: "10 min",
    weight: "Evidence",
    rolesHint: "admin -> registration",
    items: [
      { id: "d8-off", label: "Switch AI assistant OFF globally", screen: "S07" },
      { id: "d8-core", label: "Core workflows continue uninterrupted with AI OFF", screen: "S10" },
      { id: "d8-rec", label: "Recovery reconciliation evidence", screen: "S08" },
    ],
  },
];

