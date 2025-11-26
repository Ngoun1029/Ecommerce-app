import { apiRequest } from '@/app/lib/request';
import { BadgeType, ProductsDetailResponse, ProductsResponse } from '@/types/admins/Products';
import { getAuthHeaders } from '../_auth';

export async function getProductsList(
  perPage: number | string,
  page: number | string,
): Promise<ProductsResponse> {
  const headers = await getAuthHeaders({
    Accept: 'application/json',
  });
  const perPageNum = Number(perPage) ?? 15;
  const pageNum = Number(page) ?? 1;
  const response =  await apiRequest<ProductsResponse>(
    `/admin/products/data?per_page=${perPageNum}&page=${pageNum}`,
    {
      method: 'GET',
      headers,
      revalidate: 30,
      timeoutMs: 5000, 
      suppressError: true,
      fallback: { data: [], metadata: null },
    },
  );
  console.log('Products response:', response);
  return response;
}

export async function getProductDetails(id: number): Promise<ProductsDetailResponse> {
  const headers = await getAuthHeaders({ Accept: 'application/json' });
  return await apiRequest<ProductsDetailResponse>(`/admin/products/detail/${id}`, {
    method: 'GET',
    headers,
    revalidate: 30,
  });
}

export async function editProductBadge(id: number, badge: BadgeType): Promise<void> {
  const headers = await getAuthHeaders();
  return  await apiRequest<void>(`/admin/products/badge/update/${id}`, {
    method: 'PUT',
    headers: {
      ...headers,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ badge }),
  });
}