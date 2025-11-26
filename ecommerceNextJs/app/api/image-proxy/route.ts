import { NextResponse } from 'next/server';
import { getAlternateImageCandidates } from '@/lib/media';

// Simple in-memory LRU cache with TTL for proxied images.
// Kept in-module so it persists for the lifetime of the Node process.
type CacheEntry = { data: Uint8Array; contentType: string; expiresAt: number };
const CACHE_TTL = 1000 * 60 * 5; // 5 minutes
const MAX_ENTRIES = 200;
const MAX_BYTES_FOR_CACHE = 2_000_000; // 2MB per image (skip very large images)
const imageCache = new Map<string, CacheEntry>();

function cacheGet(key: string): CacheEntry | undefined {
  const entry = imageCache.get(key);
  if (!entry) return undefined;
  if (Date.now() > entry.expiresAt) {
    imageCache.delete(key);
    return undefined;
  }
  // update LRU by reinserting
  imageCache.delete(key);
  imageCache.set(key, entry);
  return entry;
}

function cacheSet(key: string, entry: CacheEntry) {
  try {
    // avoid caching huge images
    if (entry.data.byteLength > MAX_BYTES_FOR_CACHE) return;
    imageCache.set(key, entry);
    // evict oldest entries if over capacity
    while (imageCache.size > MAX_ENTRIES) {
      const oldest = imageCache.keys().next().value;
      if (!oldest) break;
      imageCache.delete(oldest);
    }
  } catch (err) {
    // ignore cache errors
  }
}

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const raw = searchParams.get('url');
    if (!raw)
      return NextResponse.json({ ok: false, message: 'Missing url param' }, { status: 400 });
    const candidates = getAlternateImageCandidates(raw);
    const cacheKey = `img::${raw}`;
    const cached = cacheGet(cacheKey);
    if (cached) {
      return new Response(Buffer.from(cached.data), {
        headers: { 'Content-Type': cached.contentType },
      });
    }
    const errors: Array<{ url: string; status?: number; error?: string }> = [];

    // Helper: fetch with a per-request timeout so a slow upstream doesn't block other candidates
    const fetchWithTimeout = async (url: string, ms = 3000) => {
      const controller = new AbortController();
      const id = setTimeout(() => controller.abort(), ms);
      try {
        const res = await fetch(url, {
          method: 'GET',
          redirect: 'follow',
          signal: controller.signal,
        });
        return res;
      } finally {
        clearTimeout(id);
      }
    };

    // Cap the number of candidates we attempt to keep response snappy
    const maxAttempts = 6;
    const toTry = candidates.slice(0, maxAttempts);

    for (const url of toTry) {
      try {
        const res = await fetchWithTimeout(url, 8000);
        if (res && res.ok) {
          const contentType = res.headers.get('content-type') || 'application/octet-stream';
          const ab = await res.arrayBuffer();
          try {
            const data = new Uint8Array(ab);
            cacheSet(cacheKey, { data, contentType, expiresAt: Date.now() + CACHE_TTL });
          } catch {}
          return new Response(Buffer.from(ab), { headers: { 'Content-Type': contentType } });
        }
        if (res) errors.push({ url, status: res.status });
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : String(err);
        errors.push({ url, error: msg });
      }
    }

    return NextResponse.json(
      { ok: false, message: 'No candidate returned a successful image', attempts: errors },
      { status: 404 },
    );
  } catch (err) {
    console.error('GET /api/image-proxy error', err);
    return NextResponse.json({ ok: false, message: 'Internal error' }, { status: 500 });
  }
}
