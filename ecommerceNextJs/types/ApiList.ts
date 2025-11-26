export type ListMetadata = Record<string, unknown> | undefined;

const isRecord = (v: unknown): v is Record<string, unknown> =>
  !!v && typeof v === 'object' && !Array.isArray(v);

export function extractList<T>(res: unknown): T[] {
  if (Array.isArray(res)) return res as T[];
  if (isRecord(res)) {
    const r = res as Record<string, unknown>;
    if (Array.isArray(r.data)) return r.data as T[];
  }
  return [];
}

export function extractMetadata(res: unknown): ListMetadata {
  if (!isRecord(res)) return undefined;
  const obj = res as Record<string, unknown>;
  const md = obj.metadata || obj.meta || obj.pagination;
  return isRecord(md) ? (md as Record<string, unknown>) : undefined;
}
