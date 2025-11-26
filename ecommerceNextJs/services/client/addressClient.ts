// Manage buyer addresses from client via internal API
import type { Address } from '@/types/User';

export async function listAddresses(signal?: AbortSignal): Promise<Address[]> {
  const res = await fetch('/api/account/addresses', {
    method: 'GET',
    headers: { Accept: 'application/json' },
    credentials: 'same-origin',
    signal,
  });
  const json = await res.json().catch(() => ({}));
  const arr = (json && (json.addresses || json.data || json)) as unknown;
  return Array.isArray(arr) ? (arr as Address[]) : [];
}

export async function createAddress(addr: Partial<Address>, signal?: AbortSignal) {
  const res = await fetch('/api/account/addresses', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify(addr || {}),
    credentials: 'same-origin',
    signal,
  });
  try {
    return await res.json();
  } catch {
    return { ok: res.ok } as unknown;
  }
}

export async function deleteAddress(id: number | string, signal?: AbortSignal) {
  const res = await fetch(`/api/account/addresses/${encodeURIComponent(String(id))}`, {
    method: 'DELETE',
    headers: { Accept: 'application/json' },
    credentials: 'same-origin',
    signal,
  });
  try {
    return await res.json();
  } catch {
    return { ok: res.ok } as unknown;
  }
}

export async function updateAddress(id: number | string, addr: Partial<Address>, signal?: AbortSignal) {
  const res = await fetch(`/api/account/addresses/${encodeURIComponent(String(id))}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify(addr || {}),
    credentials: 'same-origin',
    signal,
  });
  try {
    return await res.json();
  } catch {
    return { ok: res.ok } as unknown;
  }
}

// Backwards-compat export (temporary): alias old name
export const upsertAddress = createAddress;

