export const SOURCES: Record<string, unknown>[];
export function loadSources(call: (name: string, args: object) => Promise<any>): Promise<void>;
