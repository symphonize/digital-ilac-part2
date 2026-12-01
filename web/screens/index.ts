import { Configuration, ConfigApprovals } from "./config";
import { Capture, SyncScreen, Worksites } from "./field";
import { MyProfile } from "./my-profile";
import { Household, Profile } from "./person";
import { Approvals, Duplicates, Intake, Registry } from "./registration";
import type { ScreenProps } from "./types";

/** Screens that work today. Any other permitted screen shows that it is being set up. */
export const SCREENS: Record<string, (props: ScreenProps) => React.ReactNode | Promise<React.ReactNode>> = {
  S05: Configuration, S10: Registry, S11: Intake, S12: Household, S13: Profile, S14: Duplicates, S15: Approvals,
  S16: Worksites, S17: Capture, S18: SyncScreen, S35: ConfigApprovals, S39: MyProfile,
};
