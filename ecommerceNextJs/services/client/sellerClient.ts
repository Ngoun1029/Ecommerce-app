// Seller dashboard client helpers talking to internal role-guarded API routes

import { Product } from "@/types/Product";

// Fetch a single product by id via internal API (client-safe)
export async function getSellerProductClient(id: number | string, signal?: AbortSignal) {
  const res = await fetch(`/api/sellers/products/${id}`, {
    method: 'GET',
    headers: { Accept: 'application/json' },
    credentials: 'same-origin',
    signal,
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(String((json as any)?.message || 'Failed to load product'));
  const data = (json as any)?.data ?? (json as any)?.product ?? json;
  return data as Product;
}

// Fetch a paginated list of products via internal API (kept for potential client views)
export async function getSellerProductsClient(page = 1, per_page = 16, signal?: AbortSignal) {
  const params = new URLSearchParams({ page: String(page), per_page: String(per_page) });
  const res = await fetch(`/api/sellers/products?${params.toString()}`, {
    method: 'GET',
    headers: { Accept: 'application/json' },
    credentials: 'same-origin',
    signal,
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(String((json as any)?.message || 'Failed to fetch products'));
  const list = (json as any)?.data ?? (json as any)?.products ?? json;
  return Array.isArray(list) ? list : [];
}

export async function deleteSellerProductClient(id: number | string, signal?: AbortSignal) {
  const res = await fetch(`/api/sellers/products/${id}` , {
    method: 'DELETE',
    headers: { Accept: 'application/json' },
    credentials: 'same-origin',
    signal,
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(String(json?.message || 'Failed to delete product'));
  return json as unknown;
}

export async function getSellerCategoriesClient(signal?: AbortSignal) {
  const res = await fetch('/api/sellers/categories', {
    method: 'GET',
    headers: { Accept: 'application/json' },
    credentials: 'same-origin',
    signal,
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(String(json?.message || 'Failed to load categories'));
  const list = (json && (json.data || json.categories || [])) as unknown[];
  return Array.isArray(list) ? list : [];
}

export async function getSellerProductEditClient(id: number | string, signal?: AbortSignal) {
  const res = await fetch(`/api/sellers/products-edit/${id}`, {
    method: 'GET',
    headers: { Accept: 'application/json' },
    credentials: 'same-origin',
    signal,
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(String(json?.message || 'Failed to load product'));
  return (json && (json.data || json)) as unknown;
}

export async function createProductClient(form: FormData, signal?: AbortSignal) {
  const res = await fetch('/api/sellers/products', {
    method: 'POST',
    body: form,
    credentials: 'same-origin',
    signal,
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(String(json?.message || 'Failed to create product'));
  return json as unknown;
}

export async function updateProductClientJSON(id: number | string, body: Record<string, unknown>, signal?: AbortSignal) {
  const res = await fetch(`/api/sellers/products/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify(body || {}),
    credentials: 'same-origin',
    signal,
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(String(json?.message || 'Failed to update product'));
  return json as unknown;
}

export async function updateProductImagesClient(id: number | string, form: FormData, signal?: AbortSignal) {
  const res = await fetch(`/api/sellers/products-image/${id}`, {
    method: 'POST',
    body: form,
    credentials: 'same-origin',
    signal,
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(String(json?.message || 'Failed to update images'));
  return json as unknown;
}

export async function updateProductAttributesClient(id: number | string, body: Record<string, unknown>, signal?: AbortSignal) {
  const res = await fetch(`/api/sellers/products-attribute-update/${id}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify(body || {}),
    credentials: 'same-origin',
    signal,
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(String(json?.message || 'Failed to update attributes'));
  return json as unknown;
}

// Client-safe helpers for seller features that must run in the browser

export async function searchSellerOrdersClient({
  search,
  per_page = 5,
  signal,
}: {
  search: string;
  per_page?: number;
  signal?: AbortSignal;
}): Promise<any[]> {
  // Use internal API proxy so cookies/role flow are preserved
  const url = `/api/sellers/orders/search?search=${encodeURIComponent(search)}&per_page=${per_page}`;
  const res = await fetch(url, {
    method: 'GET',
    headers: { Accept: 'application/json' },
    credentials: 'same-origin',
    signal,
  });
  if (!res.ok) {
    // When the internal API indicates the session is unauthenticated, redirect the
    // browser to the seller login page so the user can sign in again.
    try {
      const text = await res.text().catch(() => '');
      // eslint-disable-next-line no-console
      console.error(`[searchSellerOrdersClient] HTTP ${res.status}:`, text);
    } catch (e) {
      // ignore
    }
    if (typeof window !== 'undefined' && res.status === 401) {
      // Keep current path so we can return after login
      const redirect = window.location.pathname + window.location.search;
      window.location.href = `/logins/seller?redirect=${encodeURIComponent(redirect)}`;
      // return empty list as a fallback while redirecting
      return [];
    }
    return [];
  }
  const data = await res.json().catch(() => ({} as any));
  const raw = Array.isArray(data)
    ? data
    : Array.isArray((data as any)?.data)
      ? (data as any).data
      : Array.isArray((data as any)?.orders)
        ? (data as any).orders
        : Array.isArray((data as any)?.results)
          ? (data as any).results
          : Array.isArray((data as any)?.items)
            ? (data as any).items
            : [];
  return raw as any[];
}

// get sellser order list
export async function getSellerOrdersClient(page = 1, per_page = 16, signal?: AbortSignal): Promise<any[]> {
  // Use the internal API proxy so the browser request keeps same-origin credentials and
  // the server-side role guard in `/api/sellers/orders` handles auth.
  const url = `/api/sellers/orders?page=${page}&per_page=${per_page}`;
  const res = await fetch(url, {
    method: 'GET',
    headers: { Accept: 'application/json' },
    credentials: 'same-origin',
    signal,
  });
  if (!res.ok) {
    // Return empty list on non-OK to avoid throwing in UI suggestion flows
    try {
      const txt = await res.text().catch(() => '');
      // eslint-disable-next-line no-console
      console.error(`[getSellerOrdersClient] HTTP ${res.status}:`, txt);
    } catch (e) {}
    return [];
  }
  const data = await res.json().catch(() => ({} as any));
  const raw = Array.isArray(data)
    ? data
    : Array.isArray((data as any)?.data)
      ? (data as any).data
      : Array.isArray((data as any)?.orders)
        ? (data as any).orders
        : [];
  return raw as any[];
}

// Fetch a page of seller orders along with pagination metadata (client-friendly)
export async function getSellerOrdersPageClient({
  page = 1,
  per_page = 16,
  signal,
}: {
  page?: number;
  per_page?: number;
  signal?: AbortSignal;
}): Promise<{ items: any[]; metadata: any }> {
  const url = `/api/sellers/orders?page=${page}&per_page=${per_page}`;
  const res = await fetch(url, {
    method: 'GET',
    headers: { Accept: 'application/json' },
    credentials: 'same-origin',
    signal,
  });
  if (!res.ok) {
    try {
      const txt = await res.text().catch(() => '');
      // eslint-disable-next-line no-console
      console.error(`[getSellerOrdersPageClient] HTTP ${res.status}:`, txt);
    } catch {}
    return { items: [], metadata: { current_page: page, per_page, has_next_page: false } };
  }
  const data = await res.json().catch(() => ({} as any));
  const items = Array.isArray((data as any)?.data)
    ? (data as any).data
    : Array.isArray((data as any)?.orders)
      ? (data as any).orders
      : Array.isArray(data)
        ? data
        : [];
  const metadata = (data as any)?.metadata || { current_page: page, per_page, has_next_page: items.length >= per_page };
  return { items, metadata };
}