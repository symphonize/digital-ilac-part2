/** Joins a Core API path onto CORE_API_URL without duplicating or dropping slashes. */
export function coreApiUrl(path: string, base = process.env.CORE_API_URL): string {
  if (!base) throw new Error("CORE_API_URL is required");
  return `${base.replace(/\/+$/, "")}/${path.replace(/^\/+/, "")}`;
}

/** Resolves the Core API base URL: uses Spring Boot only when useJava is true; otherwise keeps existing CORE_API_URL. */
export function resolveCoreApiBase(
  useJava: boolean,
  env: Record<string, string | undefined> = process.env,
): string | undefined {
  if (useJava) {
    return env.JAVA_CORE_API_URL?.trim() || "http://127.0.0.1:8080";
  }
  return env.CORE_API_URL;
}
