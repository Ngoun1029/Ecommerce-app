// Fetch the current authenticated user from our internal /api/me route
// Returns a JSON object that may include { ok, user } or { status: 'unauthenticated' }

export async function fetchMe(signal?: AbortSignal) {
  const res = await fetch('/api/me', {
    method: 'GET',
    credentials: 'same-origin',
    headers: { Accept: 'application/json' },
    cache: 'no-store',
    signal,
  });
  try {
    return await res.json();
  } catch {
    return { ok: false, status: 'error' } as unknown;
  }
}
