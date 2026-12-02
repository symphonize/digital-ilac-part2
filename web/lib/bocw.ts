/** BOCW registration as of today. A registration past its validity date reads as expired. */
type Registration = { bocw_status: string; bocw_valid_until: string | null };

const today = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(new Date());
const inDays = (n: number) => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(new Date(Date.now() + n * 86_400_000));

export const bocwState = (p: Registration) =>
  p.bocw_status === "registered" && p.bocw_valid_until && p.bocw_valid_until < today() ? "expired" : p.bocw_status;

/** Registered and due to lapse within sixty days. */
export const renewalDue = (p: Registration) => p.bocw_status === "registered" && !!p.bocw_valid_until && p.bocw_valid_until >= today() && p.bocw_valid_until <= inDays(60);

export const bocwTone = (state: string) => (state === "registered" ? "verified" : state === "expired" || state === "lapsed" ? "rejected" : "pending");
