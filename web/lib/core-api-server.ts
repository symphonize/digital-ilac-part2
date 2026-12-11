import "server-only";
import { coreApiUrl } from "./core-api";

/** Always false: useJava routing is disabled and all Core API calls go to CORE_API_URL. */
export async function isUseJava(): Promise<boolean> {
  return false;
}

/** Resolves a Core API endpoint URL against CORE_API_URL. */
export async function resolveCoreApiUrl(path: string): Promise<string> {
  return coreApiUrl(path);
}

