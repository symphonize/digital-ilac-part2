"use server";
// The register is searched before a new registration opens. Only masked numbers come back.
import { call } from "@/lib/api";
import type { DuplicateCheck } from "@/lib/duplicate";

export async function checkAadhaar(args: { aadhaar: string; name: string; phone: string; dob: string }) {
  return call<DuplicateCheck>("check_duplicate", args);
}
