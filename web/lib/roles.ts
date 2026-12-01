/** The 13 accounts and the screens each may open. The database holds the role; this holds what a role reaches. */
export const SHARED = ["S02", "S03"] as const;

export const ROLES = {
  admin: ["S04", "S05", "S07", "S08"],
  registration: ["S10", "S11", "S12", "S13", "S14", "S16", "S17", "S18"],
  supervisor: ["S14", "S15", "S18", "S19", "S22", "S32"],
  facilitation: ["S19", "S20", "S21", "S22", "S09"],
  department: ["S36"],
  district: ["S32", "S33", "S34", "S35"],
  employment: ["S16", "S23", "S24"],
  employer: ["S37"],
  training: ["S25", "S26", "S27"],
  counsellor: ["S13", "S28", "S29", "S30", "S31"],
  publisher: ["S06", "S09"],
  restricted: ["S38"],
  worker: ["S39", "S40", "S41", "S42"],
} as const satisfies Record<string, readonly string[]>;

export type Role = keyof typeof ROLES;
export const ROLE_LIST = Object.keys(ROLES) as Role[];
export const isRole = (v: unknown): v is Role => typeof v === "string" && Object.hasOwn(ROLES, v);

export const screensFor = (role: Role): string[] => [...SHARED, ...ROLES[role]];
export const canOpen = (role: Role, screen: string) => screensFor(role).includes(screen);
