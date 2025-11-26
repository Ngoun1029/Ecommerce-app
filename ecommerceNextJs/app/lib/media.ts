export function getAssetBaseUrl(): string {
  const raw = (process.env.NEXT_PUBLIC_BASE_URL || process.env.API_BASE_URL || '').trim();
  if (!raw) return '';
  let base = raw.replace(/\/$/, '');
  // If the API base ends with /api, strip it for static asset paths
  if (base.endsWith('/api')) base = base.slice(0, -4);
  return base;
}

export function normalizeImageUrl(img: unknown): string | undefined {
  if (!img) return undefined;
  let src: string | undefined;
  if (typeof img === 'string') {
    src = img;
  } else if (typeof img === 'object') {
    const values = Object.values(img as Record<string, unknown>).filter(
      (v) => typeof v === 'string',
    ) as string[];
    src = values[0];
  }
  if (!src) return undefined;
  // strip common signed token queries that might make URLs transient
  src = String(src).replace(/(\?|&)token=[^&]*/i, '');
  if (/^https?:\/\//i.test(src)) return src;
  // some backends store absolute paths like storage/app/public/xxx.jpg or /storage/xxx
  const base = getAssetBaseUrl();
  let clean = String(src).replace(/^\/+/, '');
  // if the path looks like storage paths, ensure /storage is preserved
  if (!clean.startsWith('storage/') && /storage\//i.test(src)) {
    clean = clean.replace(/^.*?(storage\/)/i, '$1');
  }
  return base ? `${base}/${clean}` : `/${clean}`;
}

export function normalizeImageMap(
  map: Record<string, string> | undefined | null,
): Record<string, string> {
  if (!map || typeof map !== 'object') return {};
  const base = getAssetBaseUrl();
  const out: Record<string, string> = {};
  for (const [k, v] of Object.entries(map)) {
    if (!v) continue;
    const vv = String(v).replace(/(\?|&)token=[^&]*/i, '');
    if (/^https?:\/\//i.test(vv)) out[k] = vv;
    else {
      let clean = vv.replace(/^\/+/, '');
      if (!clean.startsWith('storage/') && /storage\//i.test(vv)) {
        clean = vv.replace(/^.*?(storage\/)/i, '$1');
      }
      out[k] = base ? `${base}/${clean}` : `/${clean}`;
    }
  }
  return out;
}

export function getAlternateImageCandidates(rawUrl: string): string[] {
  if (!rawUrl) return [];
  const orig = String(rawUrl);

  const seen = new Set<string>();
  const push = (s?: string) => {
    if (s) seen.add(s);
  };

  const base = getAssetBaseUrl();

  // First, try the original URL as provided (keep query/token intact).
  push(orig);
  // If the original is a relative path, also try prefixing with configured base URL
  if (orig.startsWith('/') && base) push(`${base}${orig}`);

  // Then create a cleaned variant without token or query/hash for fallback candidates
  let url = orig.replace(/(\?|&)token=[^&]*/i, '');
  url = url.split('?')[0].split('#')[0];

  // cleaned variant
  push(url);
  if (url.startsWith('/') && base) push(`${base}${url}`);

  // protocol toggle for the cleaned URL
  const protoToggled = url.replace(/^https?:\/\//i, (m) =>
    m.toLowerCase().startsWith('https') ? 'http://' : 'https://',
  );
  if (protoToggled !== url) push(protoToggled);

  // attempt storage-like variants based on cleaned path
  const m = url.match(/^(https?:\/\/[^\/]+)?(\/.*)$/i);
  const host = m && m[1] ? m[1] : '';
  const path = m && m[2] ? m[2] : url;
  const filename = path.split('/').filter(Boolean).pop() || '';

  // remove /products/:id prefix if present
  const afterProducts = path.replace(/^\/products\/\d+\//i, '/');

  const resolvedHost = host || (base ? base : '');

  // If we have a resolved host (either from the URL or configured base), create absolute candidates.
  if (resolvedHost) {
    push(resolvedHost.replace(/\/$/, '') + '/storage' + afterProducts);
    push(resolvedHost.replace(/\/$/, '') + '/storage/app/public' + afterProducts);
    push(resolvedHost.replace(/\/$/, '') + '/uploads' + afterProducts);
    push(resolvedHost.replace(/\/$/, '') + '/storage/' + filename);
    push(resolvedHost.replace(/\/$/, '') + '/products/' + filename);
  } else {
    // fallback: keep relative variants (useful in some dev setups)
    push('/storage' + afterProducts);
    push('/storage/app/public' + afterProducts);
    push('/uploads' + afterProducts);
    push('/storage/' + filename);
    push('/products/' + filename);
  }

  return Array.from(seen);
}
