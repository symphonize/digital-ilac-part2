/** Joins a Core API path onto CORE_API_URL without duplicating or dropping slashes. */
export function coreApiUrl(path: string, base = process.env.CORE_API_URL): string {
  if (!base) throw new Error("CORE_API_URL is required");
  return `${base.replace(/\/+$/, "")}/${path.replace(/^\/+/, "")}`;
}

