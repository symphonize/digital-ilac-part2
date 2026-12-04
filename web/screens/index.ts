import { AiControls, Recovery, Users } from "./admin";
import { AadhaarSeeding, BoardWorkers, ChowkReportScreen, Conciliation, DuplicateCard, EditApplications, EditWorker, EnrolmentReport, GrievanceClosed, GrievanceDashboard, GrievanceProceedings, GrievanceRejected, GrievanceReports, GrievancesReceived, Jurisdiction } from "./alo";
import { BocwApplications, BocwRegister, BocwRemoval, BocwRenewal, LegacyRegister, RenewalApplications } from "./bocw";
import { CaseReferrals, Caseload, CounsellingPlan, Milestones } from "./counselling";
import { ConfigurationPage, CounsellingApprovals, CounsellingClosures, CounsellingEscalations, ProfilePage, SchemesPage, ServiceTimeline, WorkQueue } from "./composed";
import { EmployerWorkspace, Employers, JobMela } from "./employment";
import { Capture, SyncScreen, Worksites } from "./field";
import { KnowledgeAssistant, Library, RestrictedAccess } from "./knowledge";
import { MyProfile } from "./my-profile";
import { ReadinessPage } from "./readiness";
import { Household } from "./person";
import { DepartmentInbox, ManualRoute, MyServices, ReferralRegistry } from "./referrals";
import { Duplicates, Registry } from "./registration";
import { AnalyticalQuery, Dashboards } from "./reports";
import { Reconciliation, Training, TripAuthorisation } from "./training";
import type { ScreenProps } from "./types";
import { MyAppointments, MyJobs } from "./worker";

/** Screens that work today. Any other permitted screen shows that it is being set up. */
export const SCREENS: Record<string, (props: ScreenProps) => React.ReactNode | Promise<React.ReactNode>> = {
  S03: WorkQueue, S04: Users, S05: ConfigurationPage, S06: Library, S07: AiControls, S08: Recovery, S09: KnowledgeAssistant, S10: Registry, S11: BocwRegister, S12: Household, S13: ProfilePage, S14: Duplicates, S15: CounsellingApprovals,
  S16: Worksites, S17: Capture, S18: SyncScreen, S19: ServiceTimeline, S20: ReferralRegistry, S21: ManualRoute, S22: CounsellingClosures,
  S23: Employers, S24: JobMela, S25: Training, S26: TripAuthorisation, S27: Reconciliation,
  S28: Caseload, S29: CounsellingPlan, S30: CaseReferrals, S31: Milestones, S32: Dashboards, S33: AnalyticalQuery,
  S34: CounsellingEscalations, S36: DepartmentInbox, S37: EmployerWorkspace, S38: RestrictedAccess, S39: MyProfile, S40: MyServices, S41: MyJobs, S42: MyAppointments, S43: SchemesPage,
  S44: BocwRegister, S45: BocwApplications, S46: BocwRenewal, S47: BocwRemoval,
  S48: EditWorker, S49: EditApplications, S50: AadhaarSeeding, S51: DuplicateCard, S52: BoardWorkers, S53: EnrolmentReport, S54: Jurisdiction,
  S55: GrievancesReceived, S56: GrievanceProceedings, S57: Conciliation, S58: GrievanceRejected, S59: GrievanceClosed, S60: GrievanceDashboard, S61: GrievanceReports,
  S62: ChowkReportScreen, S63: LegacyRegister, S64: RenewalApplications, S65: ReadinessPage,
};
