"use client";
import { switchRole } from "@/app/actions";
import { PickSelect } from "./PickSelect";

export function RoleSwitcher({ current, options, label }: { current: string; options: { role: string; text: string }[]; label: string }) {
  return (
    <form action={switchRole} className="switcher">
      <label htmlFor="switch-role">{label}</label>
      <PickSelect key={current} id="switch-role" name="role" defaultValue={current} onPick={(s) => {
        if (s.value === current) return;
        void globalThis.caches?.delete("ilac-pages");
        s.form?.requestSubmit();
      }}>
        {options.map((o) => <option key={o.role} value={o.role}>{o.text}</option>)}
      </PickSelect>
    </form>
  );
}
