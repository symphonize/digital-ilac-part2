import "server-only";
import { cookies, headers } from "next/headers";
import { coreApiUrl, resolveCoreApiBase } from "./core-api";

export const USE_JAVA_COOKIE = "useJava";
export const USE_JAVA_HEADER = "x-use-java";

/** True only when ?useJava=true (same-request header or persisted cookie) is active. */
export async function isUseJava(): Promise<boolean> {
  const hdr = (await headers()).get(USE_JAVA_HEADER);
  if (hdr === "true") return true;
  if (hdr === "false") return false;
  return (await cookies()).get(USE_JAVA_COOKIE)?.value === "true";
}

/** Resolves a Core API endpoint URL using Spring Boot only when useJava=true. */
export async function resolveCoreApiUrl(path: string): Promise<string> {
  const useJava = await isUseJava();
  return coreApiUrl(path, resolveCoreApiBase(useJava));
}

