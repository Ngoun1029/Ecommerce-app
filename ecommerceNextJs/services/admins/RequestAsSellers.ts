import { apiRequest } from '@/app/lib/request';
import { RequestAsSellersResponse } from '@/types/admins/RequestAsSellers';
import { getAuthHeaders } from '../_auth';

export async function getRequestAsSellersList(
  perPage: number | string,
  page: number | string,
): Promise<RequestAsSellersResponse> {
  const headers = await getAuthHeaders({
    Accept: 'application/json',
  });
  const perPageNum = Number(perPage) ?? 15;
  const pageNum = Number(page) ?? 1;
  return await apiRequest<RequestAsSellersResponse>(
    `/admin/request-as-sellers/data?per_page=${perPageNum}&page=${pageNum}`,
    {
      method: 'GET',
      headers,
      revalidate: 30,
    },
  );
}

export async function approval(id: number): Promise<void> {
  const headers = await getAuthHeaders({ Accept: 'application/json' });
  return await apiRequest<void>(`/admin/sellers/approval/${id}`, {
    method: 'POST',
    headers,
  });
}

export async function reject(id: number): Promise<void> {
  const headers = await getAuthHeaders({ Accept: 'application/json' });
  return await apiRequest<void>(`/admin/sellers/rejected/${id}`, {
    method: 'POST',
    headers,
  });
}

export async function deletes(id: number): Promise<void> {
  const headers = await getAuthHeaders({ Accept: 'application/json' });
  return await apiRequest<void>(`/admin/request-as-sellers/remove/${id}`, {
    method: 'DELETE',
    headers,
  });
}
