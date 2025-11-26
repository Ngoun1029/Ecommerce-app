'use server';

export type ApiRequestOptions = {
  method?: 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE';
  body?: unknown;
  headers?: Record<string, string>;
  // If provided, enable ISR-style caching via next.revalidate
  revalidate?: number;
  // Optionally override cache mode; when revalidate is set, force-cache is used by default
  cache?: RequestCache;
  // Abort the request after this many milliseconds (default ~10s)
  timeoutMs?: number;
  // If true, do not throw on non-2xx responses or network errors; instead return fallback (if provided) or undefined
  suppressError?: boolean;
  // Value to return when suppressError is true and the request fails
  fallback?: unknown;
};
 


const BASE = process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:8000/api";

export async function apiRequest<T = unknown>(
  path: string,
  options: ApiRequestOptions = {},
): Promise<T> {
  if (!path.startsWith('http') && !BASE) {
    throw new Error('API base URL not configured. Set API_BASE_URL or NEXT_PUBLIC_BASE_URL.');
  }

  const url = path.startsWith('http') ? path : `${BASE}${path}`;
  const controller = new AbortController();
  const timeoutMs = typeof options.timeoutMs === 'number' ? options.timeoutMs : 10000;
  const timeout = setTimeout(() => controller.abort(), Math.max(1, timeoutMs));
  // Robust FormData detection: some server runtimes provide FormData that may not satisfy instanceof checks.
  const maybeBody: unknown = options.body;
  const isFormData =
    maybeBody &&
    typeof maybeBody === 'object' &&
    typeof (maybeBody as FormData).append === 'function' &&
    typeof (maybeBody as FormData).get === 'function';
  const headers: Record<string, string> = { ...(options.headers || {}) };
  // Only set default JSON content-type when not sending FormData and when a body exists and content-type not provided
  if (!isFormData && options.body !== undefined) {
    const hasCT = Object.keys(headers).some((k) => k.toLowerCase() === 'content-type');
    if (!hasCT) headers['Content-Type'] = 'application/json';
  }

  const init: RequestInit = {
    method: options.method || 'GET',
    headers,
    signal: controller.signal,
  };
  if (options.body !== undefined) {
    if (isFormData) {
      init.body = options.body as FormData;
    } else if (typeof options.body === 'string') {
      init.body = options.body;
    } else {
      init.body = JSON.stringify(options.body);
    }
  }

  try {
    const res = await fetch(url, {
      ...init,
      // Use force-cache when revalidate is specified, otherwise default to no-store
      cache: options.cache ?? (options.revalidate ? 'force-cache' : 'no-store'),
      ...(options.revalidate ? { next: { revalidate: options.revalidate } } : {}),
    });
    if (!res.ok) {
      if (options.suppressError) {
        const fb = options.fallback as T | undefined;
        return fb as T;
      }
      const text = await res.text().catch(() => '');
      throw new Error(`apiRequest failed: ${res.status} ${res.statusText} ${text}`);
    }
    const contentType = res.headers.get('content-type') || '';
    if (contentType.includes('application/json')) {
      const json = await res.json();
      return json as T;
    }
    const text = await res.text();
    return text as unknown as T;
  } catch (err: any) {
    // Suppress AbortError (navigation, unmount, etc.)
    if (err?.name === 'AbortError') {
      // Optionally log or ignore
      return undefined as unknown as T;
    }
    if (options.suppressError) {
      const fb = options.fallback as T | undefined;
      return fb as T;
    }
    throw err;
  } finally {
    clearTimeout(timeout);
  }
}
