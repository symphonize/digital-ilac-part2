"use client";
// The responsible role, then the staff of this centre who hold it.
import { useState } from "react";

export type Staff = { id: string; name: string; role: string };

export function RoleStaff({ id, staff, roles, role: start, owner, labels }: { id: string; staff: Staff[]; roles: [string, string][]; role?: string | null; owner?: string | null; labels: { role: string; staff: string } }) {
  const [role, setRole] = useState(start ?? "");
  const people = staff.filter((x) => x.role === role);
  return (
    <>
      <div className="field"><label htmlFor={`role-${id}`}>{labels.role} *</label>
        <select id={`role-${id}`} name="responsible_role" className="input" required value={role} onChange={(e) => setRole(e.target.value)}><option value="">—</option>{roles.map(([k, x]) => <option key={k} value={k}>{x}</option>)}</select></div>
      <div className="field"><label htmlFor={`owner-${id}`}>{labels.staff} *</label>
        <select key={role} id={`owner-${id}`} name="owner" className="input" required defaultValue={people.some((x) => x.name === owner) ? owner! : people[0]?.name ?? ""}>{people.length === 0 && <option value="">—</option>}{people.map((x) => <option key={x.id} value={x.name}>{x.name}</option>)}</select></div>
    </>
  );
}
