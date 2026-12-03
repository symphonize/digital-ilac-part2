"use client";
import { useState } from "react";

/** Shows saved details with an Edit button; the form opens only when asked. Without saved details the form is open. */
export function EditToggle({ saved, edit, cancel, open = false, children }: { saved?: boolean; edit: string; cancel: string; open?: boolean; children: React.ReactNode }) {
  const [editing, setEditing] = useState(open || !saved);
  return (
    <>
      {saved && <p><button type="button" className="btn btn-small" onClick={() => setEditing(!editing)} aria-expanded={editing}>{editing ? cancel : edit}</button></p>}
      {editing && children}
    </>
  );
}
