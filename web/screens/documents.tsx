import { CheckCircle2 } from "lucide-react";
import { ActionForm } from "@/components/ActionForm";
import { DocumentCapture } from "@/components/DocumentCapture";
import { read } from "@/lib/api";
import { captureText, detailsOf } from "./capture";
import type { DocFile, Record360 } from "./types";
import { Chip, words } from "./ui";

/** The record's documents. The desk receives them (marked, uploaded or scanned); the supervisor verifies. The database enforces both. */
export async function Documents({ record, receive = false, verify = false }: { record: Record360; receive?: boolean; verify?: boolean }) {
  const { v, t, date } = await words();
  const files = receive || verify ? await read<DocFile[]>("list_document_files", { person_id: record.person.id }) : [];
  const text = receive ? await captureText() : null;
  const button = (kind: string, status: string, label: string) => (
    <ActionForm action="set_document" className="inline">
      <input type="hidden" name="person_id" value={record.person.id} />
      <input type="hidden" name="kind" value={kind} />
      <input type="hidden" name="status" value={status} />
      <button className="btn btn-small">{label}</button>
    </ActionForm>
  );
  return (
    <ul className="panel rows docs">
      {record.documents.map((d) => {
        const file = files.find((x) => x.kind === d.kind);
        return (
          <li key={d.kind}>
            <span>{v(`doc_${d.kind}`)}</span>
            <Chip value={d.status} label={v(d.status)} />
            {file && <><span className="upload-state done"><CheckCircle2 aria-hidden="true" />{t("capUploaded")}</span><a className="link-button" href={`/documents/${record.person.id}/${d.kind}`} target="_blank" rel="noreferrer">{t("view")}</a></>}
            {receive && d.status === "pending" && button(d.kind, "received", t("markReceived"))}
            {verify && d.status === "received" && button(d.kind, "verified", t("markVerified"))}
            {receive && text && d.status !== "verified" && (!file || d.status === "pending") && (
              <DocumentCapture kind={d.kind} label={v(`doc_${d.kind}`)} text={text} personId={record.person.id} details={detailsOf(record.person, v, date)} />
            )}
          </li>
        );
      })}
    </ul>
  );
}
