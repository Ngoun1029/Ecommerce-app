import { apiRequest } from '@/app/lib/request';
import { OrderDetailResponse, OrdersResponse } from '@/types/admins/Orders';
import { getAuthHeaders } from '../_auth';

export async function getOrdersList(page: number, perPage: number): Promise<OrdersResponse> {
  const headers = await getAuthHeaders({ Accept: 'application/json' });
  const pageNum = Number(page) ?? 1;
  const perPageNum = Number(perPage) ?? 15;
  return await apiRequest<OrdersResponse>(
    `/admin/orders/data?page=${pageNum}&per_page=${perPageNum}`,
    {
      method: 'GET',
      headers,
      revalidate: 30,
    },
  );
}
export async function updateOrder(id: number, status: string): Promise<void> {
  const headers = await getAuthHeaders({ Accept: 'application/json' });
  return await apiRequest<void>(`/admin/orders/update/${id}`, {
    method: 'PATCH',
    headers,
    body: JSON.stringify({ status }),
  });
}

export async function orderDetail(id: number): Promise<OrderDetailResponse> {
  const headers = await getAuthHeaders({ Accept: 'application/json' });
  return await apiRequest<OrderDetailResponse>(`/admin/orders/${id}`, {
    method: 'GET',
    headers,
    revalidate: 30,
  });
}
