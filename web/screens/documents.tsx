import { ActionForm } from "@/components/ActionForm";
import type { Record360 } from "./types";
import { Chip, words } from "./ui";

/** The record's documents. The desk marks receipt; the supervisor verifies. The database enforces both. */
export async function Documents({ record, receive = false, verify = false }: { record: Record360; receive?: boolean; verify?: boolean }) {
  const { v, t } = await words();
  const button = (kind: string, status: string, label: string) => (
    <ActionForm action="set_document" className="inline">
      <input type="hidden" name="person_id" value={record.person.id} />
      <input type="hidden" name="kind" value={kind} />
      <input type="hidden" name="status" value={status} />
      <button className="btn btn-small">{label}</button>
    </ActionForm>
  );
  return (
    <ul className="panel rows">
      {record.documents.map((d) => (
        <li key={d.kind}>
          <span>{v(`doc_${d.kind}`)}</span>
          <Chip value={d.status} label={v(d.status)} />
          {receive && d.status === "pending" && button(d.kind, "received", t("markReceived"))}
          {verify && d.status === "received" && button(d.kind, "verified", t("markVerified"))}
        </li>
      ))}
    </ul>
  );
}
