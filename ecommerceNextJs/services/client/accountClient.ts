// Client helpers for buyer account profile endpoints

export async function fetchProfile(signal?: AbortSignal): Promise<unknown> {
  const res = await fetch('/api/account/profile', {
    method: 'GET',
    headers: { Accept: 'application/json' },
    credentials: 'same-origin',
    signal,
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(String(json?.message || 'Failed to load profile'));
  return json as unknown;
}

export async function patchProfile(payload: Record<string, unknown>, signal?: AbortSignal): Promise<{ ok: boolean } & Record<string, unknown>> {
  // Route through our internal profile API so server-side services can handle
  // backend quirks (JSON vs multipart, field normalization, etc.)
  const res = await fetch('/api/account/profile', {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify(payload || {}),
    credentials: 'same-origin',
    signal,
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(String(json?.error || json?.message || 'Failed to update profile'));
  return json as any;
}

export async function topUp(amount: number): Promise<unknown> {
  const res = await fetch('/api/buyer/top-up', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({ amount }),
    credentials: 'same-origin',
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(String(json?.message || json?.error || `topUp failed (${res.status})`));
  return json as unknown;
}

export async function fetchTopUpHistory(page = 1, per_page = 15, signal?: AbortSignal): Promise<{ ok: boolean; data: any[]; metadata?: any }> {
  const params = new URLSearchParams({ page: String(page), per_page: String(per_page) });
  const res = await fetch(`/api/buyer/top-up/history?${params.toString()}`, {
    method: 'GET',
    headers: { Accept: 'application/json' },
    credentials: 'same-origin',
    signal,
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(String(json?.error || json?.message || 'Failed to load top-up history'));
  return json as any;
}

export async function fetchTopUpDetail(id: number | string, signal?: AbortSignal): Promise<{ ok: boolean; data?: any }> {
  const res = await fetch(`/api/buyer/top-up/detail/${id}`, {
    method: 'GET',
    headers: { Accept: 'application/json' },
    credentials: 'same-origin',
    signal,
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(String(json?.error || json?.message || 'Failed to load top-up detail'));
  return json as any;
}
