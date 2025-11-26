"use server";

import { apiRequest } from '@/lib/request';
import { getAuthHeaders } from './_auth';
import { getMe } from './auth';
import { Order } from '@/types/Order';
import type { TopUp, TopUpListResponse, TopUpDetailResponse } from '@/types/TopUp';
import type { CreateBuyerOrderPayload } from '@/types/OrderCreate';
import { Addresses } from '@/types/Address';

// Buyer orders
export async function getBuyerOrders(page = 1, per_page = 10): Promise<{ orders: Order[]; metadata?: any }> {
  try {
    const headers = await getAuthHeaders({ Accept: 'application/json' });
    const params = new URLSearchParams({ page: String(page), per_page: String(per_page) });
    const res = await apiRequest<unknown>('/buyer/orders/data?' + params.toString(), {
      headers,
      revalidate: 30,
      suppressError: true,
      fallback: { data: [], metadata: null },
    });
    const data = (res as any)?.data ?? (res as any)?.orders ?? res;
    const metadata = (res as any)?.metadata ?? (res as any)?.meta ?? null;
    return { orders: Array.isArray(data) ? (data as Order[]) : [], metadata };
  } catch {
    return { orders: [], metadata: null };
  }
}

// Buyer profile image upload
export async function uploadProfileImage(form: FormData): Promise<any> {
  const headers = await getAuthHeaders({ Accept: 'application/json' });
  // Try multiple candidate endpoints and legacy paths seen in different APIs
  const envOverride = process.env.AUTH_PROFILE_IMAGE_PATH || process.env.AUTH_PROFILE_IMAGE_UPLOAD_PATH;
  // The canonical upload endpoint for this backend is `auth/image-update`.
  // Respect an explicit env override first, then try the canonical path up front,
  // and keep a couple of legacy/alternate variants as fallbacks.
  const paths = [
    ...(envOverride ? [envOverride] : []),
    'auth/image-update',
    '/auth/image-update',
    '/auth/profile-image-update',
  ];
  let lastErr: unknown = null;
  for (const p of paths) {
    try {
      return await apiRequest<any>(p, { method: 'POST', headers, body: form });
    } catch (e) {
      lastErr = e;
      // continue to try fallbacks
    }
  }
  // If none of the candidate endpoints worked, surface a helpful error including tried paths
  const tried = paths.join(', ');
  const lastMsg = lastErr instanceof Error ? lastErr.message : String(lastErr);
  throw new Error(`Upload failed; attempted endpoints: ${tried}. Last error: ${lastMsg}`);
}

// Buyer addresses
export async function listAddresses(): Promise<Array<{ id?: number | string; line1?: string; line2?: string; city?: string; state?: string; postal_code?: string; country?: string; [k: string]: unknown }>> {
  try {
    const headers = await getAuthHeaders({ Accept: 'application/json, application/vnd.api+json' });
    // Try canonical endpoints first, then legacy fallbacks
    const candidates = ['/api/auth/addresses', '/auth/addresses', '/api/profile/addresses', '/profile/addresses'];
    let result: any = null;
    let lastErr: unknown = null;
    for (const path of candidates) {
      try {
        result = await apiRequest<Addresses>(path, {
          headers,
          // No caching to ensure immediate reflection after create/update
          cache: 'no-store',
          suppressError: false,
        });
        break;
      } catch (e) {
        lastErr = e;
      }
    }
    if (!result && lastErr) throw lastErr;

    const raw = (result as any)?.data ?? (result as any)?.addresses ?? result;
    const arr = Array.isArray(raw) ? raw : raw && typeof raw === 'object' ? [raw] : [];
    const norm = arr.map((a: any) => {
      const id = a?.id ?? a?.address_id ?? a?.uid;
      const line1 = a?.address_line_1 ?? a?.line1 ?? a?.address1 ?? a?.street1 ?? '';
      const line2 = a?.address_line_2 ?? a?.line2 ?? a?.address2 ?? a?.street2 ?? '';
      const city = a?.city ?? a?.town ?? '';
      const state = a?.state ?? a?.stats ?? a?.province ?? '';
      const postal_code = a?.postal_code ?? a?.zip ?? a?.zipcode ?? '';
      const country = a?.country ?? a?.country_name ?? a?.country_code ?? '';
      return { id, line1, line2, city, state, postal_code, country, raw: a };
    });
    return norm;
  } catch {
    return [];
  }
}

export async function addAddress(payload: Record<string, unknown>): Promise<any> {
  const headers = await getAuthHeaders({ Accept: 'application/json' });
  // Prefer profile endpoints first (matches Postman), then auth variants
  const candidates = ['/api/profile/addresses', '/profile/addresses', '/api/auth/addresses', '/auth/addresses'];
  let lastErr: unknown = null;
  for (const path of candidates) {
    try {
      // Map UI fields to backend expected keys
      const apiBody: Record<string, unknown> = {
        address_line_1: (payload as any)?.line1 ?? (payload as any)?.address_line_1 ?? '',
        address_line_2: (payload as any)?.line2 ?? (payload as any)?.address_line_2 ?? '',
        city: (payload as any)?.city ?? '',
        // Backend expects 'stats' (typo). Send both just in case.
        stats: (payload as any)?.state ?? (payload as any)?.stats ?? '',
        state: (payload as any)?.state ?? undefined,
        country_code: (payload as any)?.country_code ?? (payload as any)?.country ?? '',
        postal_code: (payload as any)?.postal_code ?? '',
      };
      return await apiRequest<any>(path, { method: 'POST', headers, body: apiBody, suppressError: false });
    } catch (e) {
      lastErr = e;
    }
  }
  if (lastErr) throw lastErr;
  return { ok: false } as any;
}

export async function updateAddress(id: number | string, payload: Record<string, unknown>): Promise<any> {
  const headers = await getAuthHeaders({ Accept: 'application/json' });
  // Prefer profile endpoints first (matches your Postman), then auth, then legacy
  const candidates = [
    `/api/profile/addresses/${id}`,
    `/profile/addresses/${id}`,
    `/api/auth/addresses/${id}`,
    `/auth/addresses/${id}`,
  ];
  let lastErr: unknown = null;
  for (const path of candidates) {
    try {
      const apiBody: Record<string, unknown> = {
        address_line_1: (payload as any)?.line1 ?? (payload as any)?.address_line_1 ?? '',
        address_line_2: (payload as any)?.line2 ?? (payload as any)?.address_line_2 ?? '',
        city: (payload as any)?.city ?? '',
        stats: (payload as any)?.state ?? (payload as any)?.stats ?? '',
        state: (payload as any)?.state ?? undefined,
        country_code: (payload as any)?.country_code ?? (payload as any)?.country ?? '',
        postal_code: (payload as any)?.postal_code ?? '',
      };
      return await apiRequest<any>(path, { method: 'PUT', headers, body: apiBody, suppressError: false });
    } catch (e) {
      lastErr = e;
    }
  }
  if (lastErr) throw new Error(`updateAddress failed on: ${candidates.join(', ')} -> ${String(lastErr)}`);
  return { ok: false } as any;
}

export async function deleteAddress(id: number | string): Promise<any> {
  const headers = await getAuthHeaders({ Accept: 'application/json' });
  const candidates = [
    `/api/profile/addresses/${id}`,
    `/profile/addresses/${id}`,
    `/api/auth/addresses/${id}`,
    `/auth/addresses/${id}`,
  ];
  let lastErr: unknown = null;
  for (const path of candidates) {
    try {
      return await apiRequest<any>(path, { method: 'DELETE', headers, suppressError: false });
    } catch (e) {
      lastErr = e;
    }
  }
  if (lastErr) throw new Error(`deleteAddress failed on: ${candidates.join(', ')} -> ${String(lastErr)}`);
  return { ok: false } as any;
}

// Buyer profile
export async function getBuyerProfile(): Promise<any> {
  try {
    const [user, addresses] = await Promise.all([
      getMe().catch(() => null),
      listAddresses().catch(() => []),
    ]);
    return { user, addresses };
  } catch {
    return { user: null, addresses: [] };
  }
}

// Buyer top-up: perform remote top-up then return updated buyer profile
export async function topUp(amount: number): Promise<{ ok: boolean; data?: any; profile?: any }> {
  const headers = await getAuthHeaders({ Accept: 'application/json' });
  const attempts = ['/buyer/top-up', '/buyer/topup', '/buyer/wallet/top-up'];
  let lastErr: unknown = null;
  for (const p of attempts) {
    try {
      const res = await apiRequest<any>(p, { method: 'POST', headers, body: { amount } });
      // After top-up, attempt to fetch canonical profile details
      const profile = await getBuyerProfile().catch(() => null);
      return { ok: true, data: res, profile };
    } catch (e) {
      lastErr = e;
    }
  }
  throw lastErr ?? new Error('topUp failed');
}

// Buyer top-up history list
export async function getBuyerTopUps(page = 1, per_page = 15): Promise<{ items: TopUp[]; metadata?: any }> {
  try {
    const headers = await getAuthHeaders({ Accept: 'application/json' });
    const params = new URLSearchParams({ page: String(page), per_page: String(per_page) });
    const path = `/buyer/top-up/data?${params.toString()}`;
    const res = await apiRequest<TopUpListResponse | unknown>(path, {
      headers,
      revalidate: 15,
      suppressError: true,
      fallback: { data: [], metadata: null },
    });
    const data = (res as any)?.data ?? (res as any)?.items ?? res;
    const metadata = (res as any)?.metadata ?? (res as any)?.meta ?? null;
    const arr: TopUp[] = Array.isArray(data) ? (data as TopUp[]) : [];
    return { items: arr, metadata };
  } catch {
    return { items: [], metadata: null };
  }
}

// Single top-up detail
export async function getBuyerTopUpDetail(id: number | string): Promise<TopUp | null> {
  try {
    const headers = await getAuthHeaders({ Accept: 'application/json' });
    const path = `/buyer/top-up/detail/${id}`;
    const res = await apiRequest<TopUpDetailResponse | unknown>(path, {
      headers,
      suppressError: true,
      fallback: null,
    });
    const data = (res as any)?.data ?? res;
    if (data && typeof data === 'object') return data as TopUp;
    return null;
  } catch {
    return null;
  }
}

export async function updateBuyerProfile(payload: Record<string, unknown>): Promise<boolean> {
  try {
    const headers = await getAuthHeaders({ Accept: 'application/json' });

    // Normalize incoming fields
    const normalizeGender = (g: unknown) => {
      if (!g) return undefined;
      const s = String(g).toLowerCase();
      if (s.startsWith('m')) return 'male';
      if (s.startsWith('f')) return 'female';
      return 'other';
    };
    const normalizeDOB = (d: unknown) => {
      if (!d) return undefined;
      const s = String(d);
      if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
      const dt = new Date(s);
      if (!isNaN(dt.getTime())) return dt.toISOString().slice(0, 10);
      return s;
    };

    const jsonBody: Record<string, unknown> = {
      full_name: (payload as any)?.full_name ?? (payload as any)?.name ?? undefined,
      email: (payload as any)?.email ?? undefined,
      phone: (payload as any)?.phone ?? undefined,
      gender: normalizeGender((payload as any)?.gender),
      dob: normalizeDOB((payload as any)?.dob ?? (payload as any)?.birth_date),
      image: (payload as any)?.image ?? undefined,
    };

    // First attempt: JSON PATCH (many backends accept this for non-file profile updates)
    try {
      const resJson = await apiRequest<unknown>('/auth/profile-update', {
        method: 'PATCH',
        headers: { ...headers, 'Content-Type': 'application/json' },
        body: jsonBody,
        suppressError: true,
        fallback: { ok: false },
      });
      const ok1 =
        (resJson as any)?.ok === true ||
        /success/i.test(String((resJson as any)?.status ?? '')) ||
        Boolean((resJson as any)?.data || (resJson as any)?.user);
      if (ok1) return true;
    } catch {
      // fall through to form-data attempt
    }

    // Fallback: multipart/form-data (required when uploading a Blob image)
    const form = new FormData();
    const addIf = (k: string, v: unknown) => {
      if (v !== undefined && v !== null && String(v).length) form.append(k, String(v));
    };
    addIf('full_name', jsonBody.full_name);
    addIf('email', jsonBody.email);
    addIf('gender', jsonBody.gender);
    addIf('phone', jsonBody.phone);
    addIf('dob', jsonBody.dob);
    try {
      const img: any = (payload as any)?.image;
      if (img instanceof Blob) form.append('image', img as Blob);
      // If it's a string URL and backend supports it via form field, send as well
      if (typeof img === 'string' && img.trim().length) form.append('image', img.trim());
    } catch {}

    const res = await apiRequest<unknown>('/auth/profile-update', {
      method: 'PATCH',
      headers, // do NOT set Content-Type for FormData
      body: form,
      suppressError: true,
      fallback: { ok: false },
    });
    const ok =
      (res as any)?.ok === true ||
      /success/i.test(String((res as any)?.status ?? '')) ||
      Boolean((res as any)?.data || (res as any)?.user);
    return ok;
  } catch {
    return false;
  }
}

// Single order detail
export async function getBuyerOrderDetail(id: number | string): Promise<any | null> {
  try {
    const headers = await getAuthHeaders({ Accept: 'application/json' });
    const candidates = [`/buyer/orders/detail/${id}`];
    for (const p of candidates) {
      const res = await apiRequest<unknown>(p, {
        headers,
        revalidate: 30,
        suppressError: true,
        fallback: null,
      });
      const data = (res as any)?.data ?? res;
      if (data) return data;
      console.log(data);
    }
    return null;
  } catch {
    return null;
  }
}



// Cancel buyer order
export async function cancelBuyerOrder(id: number | string): Promise<boolean> {
  const headers = await getAuthHeaders({ Accept: 'application/json' });
  const attempts: Array<{ path: string; method: 'POST' | 'PATCH' | 'PUT'; body?: any }> = [
    { path: `/buyer/orders/cancel/${id}`, method: 'PUT' },
    { path: `/buyer/orders/cancel/${id}`, method: 'POST' },
    { path: `/buyer/orders/${id}`, method: 'PATCH', body: { status: 'canceled' } },
  ];
  for (const a of attempts) {
    try {
      const res = await apiRequest<any>(a.path, {
        method: a.method,
        headers,
        body: a.body,
        suppressError: true,
        fallback: { ok: false },
      });
      if ((res as any)?.ok !== false) return true;
    } catch {
      // try next
    }
  }
  return false;
}

// Product reviews (buyer-facing)
export async function getProductReviews(productId: string | number, page = 1, per_page = 15): Promise<{ items: any[]; metadata?: any }> {
  try {
    const headers = await getAuthHeaders({ Accept: 'application/json' });
    const params = new URLSearchParams({ per_page: String(per_page), page: String(page) });
    const path = `/buyer/reviews/data/${productId}?${params.toString()}`;
    const res = await apiRequest<any>(path, {
      headers,
      revalidate: 30,
      suppressError: true,
      fallback: { data: [], metadata: null },
    });
    const data = (res as any)?.data ?? (res as any)?.items ?? [];
    const metadata = (res as any)?.metadata ?? (res as any)?.meta ?? null;
    return { items: Array.isArray(data) ? data : [], metadata };
  } catch {
    return { items: [], metadata: null };
  }
}

export async function postReview(payload: { product_id: number | string; rating: number; comment: string }): Promise<any> {
  const headers = await getAuthHeaders({ Accept: 'application/json' });
  // POST to buyer/reviews
  const res = await apiRequest<any>('/buyer/reviews', {
    method: 'POST',
    headers,
    body: payload,
    suppressError: false,
  });
  return res;
}

// Request to become a seller (buyer-facing)
export async function requestAsSeller(description: string): Promise<any> {
  const headers = await getAuthHeaders({ Accept: 'application/json' });
  const body = { description };
  const res = await apiRequest<any>('/request-as-seller', {
    method: 'POST',
    headers,
    body,
    suppressError: false,
  });
  return res;
}

// Create buyer order
export async function createBuyerOrder(
  payload: CreateBuyerOrderPayload & { shipping_address_id?: number | string; notes?: string } & Record<string, unknown>,
): Promise<any> {
  const headers = await getAuthHeaders({ Accept: 'application/json' });
  // According to Postman, POST /api/buyer/orders is the canonical endpoint
  const attempts = ['/buyer/orders'];
  let lastErr: unknown = null;
  for (const path of attempts) {
    try {
      const res = await apiRequest<any>(path, {
        method: 'POST',
        headers,
        body: payload,
        suppressError: false,
      });
      const data = (res as any)?.data ?? (res as any)?.order ?? res;
      return data;
    } catch (e) {
      lastErr = e;
    }
  }
  const details = `attempted: ${attempts.join(', ')} -> ${String(lastErr)}`;
  throw new Error('createBuyerOrder failed: ' + details);
}
