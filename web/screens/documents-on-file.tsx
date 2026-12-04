// A dependent's documents: what is on file, and adding one.
import { ActionForm } from "@/components/ActionForm";
import { ProofFile } from "@/components/ProofFile";
import { read } from "@/lib/api";
import { Select, words } from "./ui";

export type MemberFile = { source: "counselling" | "worker"; kind: string; file_name: string; by_name: string | null; at: string };
const KINDS = ["aadhaar", "age_proof", "relationship", "education"];

export async function documentLinks(member: string) {
  const [files, { v }] = await Promise.all([read<MemberFile[]>("list_member_files", { member_id: member }), words()]);
  return files.map((x) => ({ key: `${x.source}-${x.kind}`, href: `/counselling-files/${member}/${x.source}/${x.kind}`,
    label: x.source === "worker" ? `${v(`doc_${x.kind}`)} (${v("onWorkerRecord")})` : v(`cdoc_${x.kind}`) }));
}

export async function AddDocument({ member }: { member: string }) {
  const { v, t } = await words();
  return (
    <ActionForm action="add_counselling_file" className="panel" reset>
      <input type="hidden" name="member_id" value={member} />
      <div className="form-grid"><Select name="kind" id={`doc-${member}`} label={t("documentType")} required options={KINDS.map((k) => [k, v(`cdoc_${k}`)])} /></div>
      <ProofFile label={t("uploadDocument")} done={t("proofUploaded")} failed={t("proofTooLarge")} />
      <button className="btn">{t("saveDocument")}</button>
    </ActionForm>
  );
}
