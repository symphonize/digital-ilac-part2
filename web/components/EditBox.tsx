"use client";
// Saved details in a box with an Edit button; Edit turns the same box into the form.
import { Pencil, X } from "lucide-react";
import { useState } from "react";

export function EditBox({ title, view, edit, cancel, open = false, locked, children }: { title: string; view: React.ReactNode; edit: string; cancel: string; open?: boolean; locked?: boolean; children?: React.ReactNode }) {
  const [editing, setEditing] = useState(open && !locked);
  return (
    <section className="panel edit-box">
      <div className="card-head">
        <h3>{title}</h3>
        {!locked && <button type="button" className={editing ? "btn btn-small" : "btn btn-small btn-main"} aria-expanded={editing} onClick={() => setEditing(!editing)}>{editing ? <X aria-hidden="true" /> : <Pencil aria-hidden="true" />} {editing ? cancel : edit}</button>}
      </div>
      {editing ? children : view}
    </section>
  );
}
