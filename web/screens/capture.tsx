// Words for the upload and scan buttons, and the details a scanned page carries.
import { getTranslations } from "next-intl/server";
import type { CaptureText } from "@/components/DocumentCapture";
import type { Details } from "@/lib/scan";
import { words } from "./ui";
import type { Person } from "./types";

export async function captureText(): Promise<CaptureText> {
  const [{ t, v, f }, brand] = await Promise.all([words(), getTranslations("brand")]);
  return {
    upload: t("capUpload"), scan: t("capScan"), scanning: t("capScanning"), uploading: t("capUploading"), uploaded: t("capUploaded"), remove: t("capRemove"),
    failed: t("capFailed"), choose: t("capChoose"), scannerTitle: t("capScannerTitle"), scannerHint: t("capScannerHint"), uploadedCopy: t("capUploadedCopy"), tooLarge: t("capTooLarge"), fromScan: t("capFromScan"), fromUpload: t("capFromUpload"),
    words: {
      board: brand("board"), scanned: t("capScannedAt"), name: f("name_en"), address: f("address"), mobile: f("mobile"), dob: f("dob"), gender: f("gender"),
      ref: f("ref"), regNo: f("bocw_number"), validUntil: f("bocw_valid_until"),
      title: Object.fromEntries(["photo", "identity", "address", "bocw_card"].map((k) => [k, v(`doc_${k}`)])),
    },
  };
}

/** What a scanned page of this worker's document would carry. */
export const detailsOf = (p: Person & { bocw_valid_until?: string | null }, v: (k: string) => string, date: (s: string | null) => string): Details => ({
  name: p.name_en, ref: p.ref, address: p.address ?? undefined, mobile: p.mobile ?? undefined, dob: p.dob ? date(p.dob) : undefined,
  gender: p.gender ? v(p.gender) : undefined, bocwNumber: p.bocw_number ?? undefined, bocwUntil: p.bocw_valid_until ? date(p.bocw_valid_until) : undefined,
});
