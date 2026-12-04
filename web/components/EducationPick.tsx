"use client";
// Type to search the classes and courses, or scroll the list; a value that is not listed is kept as typed.
import { useState } from "react";
import { EDUCATION } from "@/lib/education";
import { Combo } from "./Combo";

export function EducationPick({ name, label, defaultValue = "", placeholder, none, optional }: { name: string; label: string; defaultValue?: string; placeholder: string; none: string; optional?: boolean }) {
  const [value, setValue] = useState(defaultValue);
  return <Combo name={name} label={label} value={value} onText={setValue} onPick={(o) => setValue(o.value)} placeholder={placeholder} none={none} optional={optional}
    options={EDUCATION.map((e) => ({ value: e, search: e.replace(/\./g, "") + " " + e }))} />;
}
