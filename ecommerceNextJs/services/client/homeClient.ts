// Home page client helpers for categories and other sections


function buildBaseOrigin(): string | undefined {
  const base =
    (typeof process !== 'undefined' && (process.env.NEXT_PUBLIC_BASE_URL || process.env.API_BASE_URL)) ||
    (typeof process !== 'undefined' && process.env.VERCEL_URL) ||
    undefined;
  if (base) return base.startsWith('http') ? base : `https://${base}`;
  if (typeof window !== 'undefined' && window.location?.origin) return window.location.origin;
  return undefined;
}

export async function getHomeCategories(
  signal?: AbortSignal,
): Promise<Array<{ id: number | string; name: string }>> {
  const origin = buildBaseOrigin();
  const candidates = [
    // Prefer internal Next API to avoid CORS and unify shapes
    '/api/home/category',
    '/api/categories',
    origin ? `${origin.replace(/\/$/, '')}/home/category` : undefined,
    origin ? `${origin.replace(/\/$/, '')}/categories` : undefined,
    '/home/category',
    '/categories',
  ].filter(Boolean) as string[];

  for (const url of candidates) {
    try {
      const res = await fetch(url, {
        method: 'GET',
        headers: { Accept: 'application/json' },
        credentials: 'omit',
        signal,
      });
      const json = await res.json().catch(() => ({} as any));
      const arr = (json && (json.data || json.categories || json.list || json)) as unknown;
      if (!Array.isArray(arr)) continue;
      return arr
        .map((c: unknown) => {
          if (!c || typeof c !== 'object') return null;
          const obj = c as Record<string, unknown>;
          const id = obj.id ?? obj.value ?? obj.key;
          const name = obj.name ?? obj.label ?? String(id ?? '');
          return id == null ? null : { id: id as number | string, name: String(name) };
        })
        .filter((v): v is { id: number | string; name: string } => v !== null);
    } catch {
      // try next
    }
  }
  return [];
}
