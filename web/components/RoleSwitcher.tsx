"use client";
import { useFormStatus } from "react-dom";
import { switchRole } from "@/app/actions";
import { PickSelect } from "./PickSelect";

function Label({ id, idle, busy }: { id: string; idle: string; busy: string }) {
  const { pending } = useFormStatus();
  return <label htmlFor={id} aria-live="polite">{pending ? busy : idle}</label>;
}

export function RoleSwitcher({ id = "switch-role", current, options, label, busy }: { id?: string; current: string; options: { role: string; text: string }[]; label: string; busy: string }) {
  return (
    <form action={switchRole} className="switcher">
      <Label id={id} idle={label} busy={busy} />
      <PickSelect key={current} id={id} name="role" defaultValue={current} onPick={(s) => {
        if (s.value === current) return;
        void globalThis.caches?.delete("ilac-pages");
        s.form?.requestSubmit();
      }}>
        {options.map((o) => <option key={o.role} value={o.role}>{o.text}</option>)}
      </PickSelect>
    </form>
  );
}
