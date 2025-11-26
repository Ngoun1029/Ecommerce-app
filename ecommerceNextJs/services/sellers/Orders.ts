import { apiRequest } from '@/app/lib/request';
import { getAuthHeaders } from '../_auth';
import { OrderGraph } from '@/types/sellers/OrderGraph';
import { OrdersResponse } from '@/types/sellers/Orders';
import { OrderDetailResponse } from '@/types/admins/Orders';

// Simple shared currency formatter (duplicated in page for now; consider extracting later)
export function formatCurrency(value: any) {
  const num = typeof value === 'number' ? value : Number(value);
  if (!isFinite(num)) return '—';
  return num.toLocaleString('en-US', { style: 'currency', currency: 'USD' });
}

// get order graph data
export async function getSellerOrderGraph(): Promise<OrderGraph | null> {
  try {
    const headers = await getAuthHeaders({ Accept: 'application/json' });
    const res = await apiRequest<unknown>('/seller/order-items-graph', { headers, revalidate: 30, suppressError: true, fallback: null });
    const data = (res as any)?.data ?? res;
    return data ?? null;
  } catch {
    return null;
  }
}

// Fallback graph derived from order items when dedicated graph endpoint lacks data.
export async function getSellerOrderGraphFromItems(limit = 200): Promise<number[]> {
  try {
    const list = await getOrdersList(1, limit);
    const items = Array.isArray(list?.data) ? list.data : [];
    const counts = new Map<string, number>();
    for (const it of items) {
      const created = (it as any)?.created_at || '';
      const day = created.slice(0, 10); // YYYY-MM-DD
      if (!day) continue;
      counts.set(day, (counts.get(day) || 0) + 1);
    }
    const ordered = Array.from(counts.entries()).sort((a, b) => a[0].localeCompare(b[0]));
    return ordered.map(([, c]) => c);
  } catch {
    return [];
  }
}

export async function getOrdersList(page: number, perPage: number): Promise<OrdersResponse> {
  const headers = await getAuthHeaders({ Accept: 'application/json' });
  const pageNum = Number(page) ?? 1;
  const perPageNum = Number(perPage) ?? 15;
  return await apiRequest<OrdersResponse>(
    `/seller/order-items/data?page=${pageNum}&per_page=${perPageNum}`,
    {
      method: 'GET',
      headers,
      revalidate: 30,
    },
  );
}

export async function orderDetail(id: number): Promise<OrderDetailResponse> {
  const headers = await getAuthHeaders({ Accept: 'application/json' });
  const resp = await apiRequest<OrderDetailResponse>(`/seller/order-items/detail/${id}`, {
    method: 'GET',
    headers,
    revalidate: 30,
  });
  console.log('[orderDetail] response:', resp);
  return resp;
}

// search seller orders
export async function searchSellerOrders({
  search,
  page = 1,
  perPage = 16,
}: {
  search: string;
  page?: number;
  perPage?: number;
}): Promise<OrdersResponse> {
  const headers = await getAuthHeaders({ Accept: 'application/json' });
  const pageNum = Number(page) ?? 1;
  const perPageNum = Number(perPage) ?? 16;
  const encodedSearch = encodeURIComponent(search);
  const resp = await apiRequest<OrdersResponse>(
    `/seller/order-items/search?search=${encodedSearch}&per_page=${perPageNum}&page=${pageNum}`,
    {
      method: 'GET',
      headers,
      revalidate: 30,
    },
  );
  console.log('[searchSellerOrders] response:', resp);
  return resp;
}