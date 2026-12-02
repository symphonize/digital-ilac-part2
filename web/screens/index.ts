import { Configuration } from "./config";
import { AiControls, Recovery, Users } from "./admin";
import { CaseReferrals, Caseload, CounsellingPlan, Milestones } from "./counselling";
import { WorkAndActivity } from "./dashboard";
import { EmployerWorkspace, Employers, JobMela } from "./employment";
import { Capture, SyncScreen, Worksites } from "./field";
import { KnowledgeAssistant, Library, RestrictedAccess } from "./knowledge";
import { MyProfile } from "./my-profile";
import { Household, Profile } from "./person";
import { ClosureAndEscalation, DepartmentInbox, Escalations, ManualRoute, MyServices, ReferralDetail, ReferralRegistry } from "./referrals";
import { Approvals, Duplicates, Intake, Registry } from "./registration";
import { AnalyticalQuery, Dashboards } from "./reports";
import { Reconciliation, Training, TripAuthorisation } from "./training";
import type { ScreenProps } from "./types";
import { Schemes } from "./schemes";
import { MyAppointments, MyJobs } from "./worker";

/** Screens that work today. Any other permitted screen shows that it is being set up. */
export const SCREENS: Record<string, (props: ScreenProps) => React.ReactNode | Promise<React.ReactNode>> = {
  S03: WorkAndActivity, S04: Users, S05: Configuration, S06: Library, S07: AiControls, S08: Recovery, S09: KnowledgeAssistant, S10: Registry, S11: Intake, S12: Household, S13: Profile, S14: Duplicates, S15: Approvals,
  S16: Worksites, S17: Capture, S18: SyncScreen, S19: ReferralDetail, S20: ReferralRegistry, S21: ManualRoute, S22: ClosureAndEscalation,
  S23: Employers, S24: JobMela, S25: Training, S26: TripAuthorisation, S27: Reconciliation,
  S28: Caseload, S29: CounsellingPlan, S30: CaseReferrals, S31: Milestones, S32: Dashboards, S33: AnalyticalQuery,
  S34: Escalations, S36: DepartmentInbox, S37: EmployerWorkspace, S38: RestrictedAccess, S39: MyProfile, S40: MyServices, S41: MyJobs, S42: MyAppointments, S43: Schemes,
};
