
// Backward-compatible seller product service used by legacy components
// Prefer using services/client/sellerClient in new code
import { apiRequest } from '@/app/lib/request';
import type { AddProduct, ProductsResponse } from '@/types/sellers/Products';
import type { Product } from '@/types/Product';
import { getAuthHeaders } from '../_auth';

export async function addProduct(form: AddProduct) {
  // Build FormData to match backend expectations
  const fd = new FormData();
  if (form.category_id != null) fd.append('category_id', String(form.category_id));
  if (form.name) fd.append('name', String(form.name));
  if (form.description != null) fd.append('description', String(form.description));
  if (form.price != null) fd.append('price', String(form.price));
  if (form.stock != null) fd.append('stock', String(form.stock));
  if (form.sale_price != null) fd.append('sale_price', String(form.sale_price));
  if (form.status != null) fd.append('status', String(form.status));
  if (form.free_delivery != null) fd.append('free_delivery', String(form.free_delivery ? 1 : 0));
  if (form.delivery_fee != null) fd.append('delivery_fee', String(form.delivery_fee));
  if (form.in_stock != null) fd.append('in_stock', String(form.in_stock ? 1 : 0));
  if (form.point != null) fd.append('point', String(form.point));
  (form.images || []).forEach((file: File) => fd.append('image[]', file));
  (form.colors || []).forEach((c: string) => fd.append('color[]', c));
  (form.sizes || []).forEach((s: string) => fd.append('size[]', s));

  const res = await fetch('/api/sellers/products', {
    method: 'POST',
    body: fd,
    credentials: 'same-origin',
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    const msg = (json && (json.message || json.error)) || 'Failed to add product';
    throw new Error(String(msg));
  }
  return json as unknown;
}

// Canonical seller products list (page first for consistency with other list services)
export async function getSellerProducts(
  page: number | string = 1,
  perPage: number | string = 16,
): Promise<{ products: Product[]; metadata?: any }> {
  try {
    const headers = await getAuthHeaders({ Accept: 'application/json' });
    const params = new URLSearchParams({ per_page: String(perPage), page: String(page) });
    const res = await apiRequest<ProductsResponse>('/seller/products?' + params.toString(), {
      method: 'GET',
      headers,
      revalidate: 30,
      suppressError: true,
      fallback: { data: [], metadata: null },
    });
    const dataRaw = (res as any)?.data ?? (res as any)?.products ?? res;
    const metadata = (res as any)?.metadata ?? (res as any)?.meta ?? null;
    const products: Product[] = Array.isArray(dataRaw) ? (dataRaw as Product[]) : [];
    if (process.env.NODE_ENV !== 'production') {
      // Lightweight debug log (will appear in server console during dev)
      console.debug('getSellerProducts()', {
        requested: { page, perPage },
        count: products.length,
        hasMeta: !!metadata,
      });
    }
    return { products, metadata };
  } catch (err) {
    if (process.env.NODE_ENV !== 'production') {
      console.error('getSellerProducts() failed', err);
    }
    return { products: [], metadata: null };
  }
}

//product detail
export async function getSellerProduct(id: number | string): Promise<any | null> {
  try {
    const headers = await getAuthHeaders({ Accept: 'application/json' });
    const res = await apiRequest<unknown>(`/seller/products/${id}`, { headers, revalidate: 30, suppressError: true, fallback: null });
    const data = (res as any)?.data ?? res;
    return data ?? null;
  } catch {
    return null;
  }
}
// get product edit detail for editing
export async function getSellerProductEdit(id: number | string): Promise<any | null> {
  try {
    const headers = await getAuthHeaders({ Accept: 'application/json' });
    const candidates = [`/seller/products-edit/${id}`, `/seller/products/${id}`];
    for (const p of candidates) {
      const res = await apiRequest<unknown>(p, { headers, revalidate: 30, suppressError: true, fallback: null });
      const data = (res as any)?.data ?? res;
      if (data) return data;
    }
    return null;
  } catch {
    return null;
  }
}
 // upsert product
export async function upsertProduct(id: number | string, body: Record<string, unknown>): Promise<any> {
  const headers = await getAuthHeaders({ Accept: 'application/json' });
  try {
    return await apiRequest<any>(`/seller/products/${id}`, { method: 'PUT', headers, body, suppressError: true, fallback: {} });
  } catch {
    // Try legacy path
    return await apiRequest<any>(`/seller/products-update/${id}`, { method: 'PUT', headers, body, suppressError: true, fallback: {} });
  }
}

// Update product images
// Matches internal API at /api/sellers/products-image/:id
export async function updateSellerProductImages(
  id: number | string,
  opts: { current_image?: string[]; files?: File[] } = {},
): Promise<unknown> {
  const fd = new FormData();
  (opts.current_image || []).forEach((img) => fd.append('current_image[]', img));
  (opts.files || []).forEach((file) => fd.append('image[]', file));

  const res = await fetch(`/api/sellers/products-image/${id}`, {
    method: 'POST',
    body: fd,
    credentials: 'same-origin',
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    const msg = (json && (json.message || json.error)) || 'Failed to update images';
    throw new Error(String(msg));
  }
  return json as unknown;
}

// Update product attributes (color/size). Body accepts old_* and new arrays
// Matches internal API at /api/sellers/products-attribute-update/:id
export async function updateSellerProductAttributes(
  id: number | string,
  body: {
    old_color?: string[];
    old_size?: string[];
    color?: string[];
    size?: string[];
  },
): Promise<unknown> {
  const res = await fetch(`/api/sellers/products-attribute-update/${id}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify(body || {}),
    credentials: 'same-origin',
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    const msg = (json && (json.message || json.error)) || 'Failed to update attributes';
    throw new Error(String(msg));
  }
  return json as unknown;
}

// Search seller products with filters: search, category_id, in_stock, min_price, max_price
export async function searchSellerProducts({
  search = '',
  category_id = '',
  in_stock = '',
  min_price = '',
  max_price = '',
  page = 1,
  per_page = 16,
}: {
  search?: string;
  category_id?: string | number;
  in_stock?: string | number | boolean;
  min_price?: string | number;
  max_price?: string | number;
  page?: number;
  per_page?: number;
}): Promise<{ products: unknown[]; metadata?: any }> {
  try {
    const headers = await getAuthHeaders({ Accept: 'application/json' });
    const params = new URLSearchParams();
    if (search) params.append('search', String(search));
    if (category_id) params.append('category_id', String(category_id));
    if (in_stock !== '' && in_stock !== undefined) params.append('in_stock', String(in_stock));
    if (min_price !== '' && min_price !== undefined) params.append('min_price', String(min_price));
    if (max_price !== '' && max_price !== undefined) params.append('max_price', String(max_price));
    params.append('page', String(page));
    params.append('per_page', String(per_page));
    const res = await apiRequest<unknown>(
      '/seller/product/search?' + params.toString(),
      { headers, revalidate: 30, suppressError: true, fallback: { data: [], metadata: null } }
    );
    const data = (res as any)?.data ?? (res as any)?.products ?? res;
    const metadata = (res as any)?.metadata ?? (res as any)?.meta ?? null;
    return { products: Array.isArray(data) ? data : [], metadata };
  } catch {
    return { products: [], metadata: null };
  }
}