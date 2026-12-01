"use client";
import { useRouter } from "next/navigation";
import { PickSelect } from "./PickSelect";

export function RecordPicker({ path, selected, options, label, blank }: { path: string; selected: string; options: { id: string; text: string }[]; label: string; blank: string }) {
  const router = useRouter();
  return (
    <div className="panel field picker">
      <label htmlFor="record">{label}</label>
      <PickSelect key={selected} id="record" defaultValue={selected} onPick={(s) => { if (s.value && s.value !== selected) router.push(`${path}?id=${s.value}`); }}>
        <option value="" disabled>{blank}</option>
        {options.map((o) => <option key={o.id} value={o.id}>{o.text}</option>)}
      </PickSelect>
    </div>
  );
}
