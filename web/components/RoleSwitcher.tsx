"use client";
import { useFormStatus } from "react-dom";
import { switchRole } from "@/app/actions";
import { PickSelect } from "./PickSelect";

function Label({ idle, busy }: { idle: string; busy: string }) {
  const { pending } = useFormStatus();
  return <label htmlFor="switch-role" aria-live="polite">{pending ? busy : idle}</label>;
}

export function RoleSwitcher({ current, options, label, busy }: { current: string; options: { role: string; text: string }[]; label: string; busy: string }) {
  return (
    <form action={switchRole} className="switcher">
      <Label idle={label} busy={busy} />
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
