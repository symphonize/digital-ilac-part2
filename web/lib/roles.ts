/** The 14 accounts and the screens each may open. The database holds the role; this holds what a role reaches. */
export const SHARED = ["S02", "S03"] as const;

export const ROLES = {
  admin: ["S04", "S05", "S07", "S08"],
  registration: ["S10", "S11", "S12", "S13", "S28", "S44", "S45", "S64", "S46", "S14", "S16", "S17", "S18", "S65", "S43"],
  alo: ["S10", "S11", "S12", "S13", "S44", "S45", "S63", "S64", "S49", "S53", "S54", "S55", "S56", "S57", "S58", "S59", "S60", "S61", "S62", "S52", "S46", "S50", "S51", "S48", "S47"],
  supervisor: ["S13", "S14", "S15", "S45", "S64", "S18", "S19", "S22", "S32", "S65"],
  facilitation: ["S19", "S20", "S21", "S22", "S43", "S09"],
  department: ["S36"],
  district: ["S32", "S33", "S34"],
  employment: ["S16", "S23", "S24"],
  employer: ["S37"],
  training: ["S25", "S26", "S27", "S65", "S16"],
  counsellor: ["S13", "S28", "S29", "S30", "S31", "S43"],
  publisher: ["S06", "S09"],
  restricted: ["S38"],
  worker: ["S39", "S43", "S40", "S41", "S42"],
} as const satisfies Record<string, readonly string[]>;

export type Role = keyof typeof ROLES;
export const ROLE_LIST = Object.keys(ROLES) as Role[];
export const isRole = (v: unknown): v is Role => typeof v === "string" && Object.hasOwn(ROLES, v);

/** Roles that own development plan follow-ups; only they have a work queue. Others are told by the bell and their own lists. */
export const FOLLOW_UP_ROLES: Role[] = ["registration", "alo", "supervisor", "counsellor", "facilitation", "training", "employment"];
export const screensFor = (role: Role): string[] => [...SHARED.filter((code) => code !== "S03" || FOLLOW_UP_ROLES.includes(role)), ...ROLES[role]];
export const canOpen = (role: Role, screen: string) => screensFor(role).includes(screen);

/** A role whose menu is in sections, as the Labour Department's portal has it. A text starting with "/" is a page outside the screens. */
export type MenuEntry = string | { group: string; items: string[] };
export const MENUS: Partial<Record<Role, MenuEntry[]>> = {
  alo: [
    "S02",
    { group: "ilac", items: ["S03", "S10", "S12", "S13"] },
    { group: "registrationReport", items: ["S44", "S45", "S63", "S64", "S49", "S53"] },
    "S54",
    { group: "grievance", items: ["S55", "S56", "S57", "S58", "S59", "S60", "S61"] },
    "S62",
    { group: "board", items: ["S52", "S46", "S50", "S51", "S48", "S47"] },
    { group: "services", items: ["/check-worker-status"] },
  ],
};
