// import { apiFetch } from '@/app/lib/api';
import { apiRequest } from '@/app/lib/request';
import { SellersResponse } from '@/types/admins/Seller';
import { getAuthHeaders } from '../_auth';

export async function getSellersList(
  perPage: number | string,
  page: number | string,
): Promise<SellersResponse> {
  const headers = await getAuthHeaders({ Accept: 'application/json' });
  const perPageNum = Number(perPage) ?? 15;
  const pageNum = Number(page) ?? 1;
  return await apiRequest<SellersResponse>(
    `/admin/sellers/data?per_page=${perPageNum}&page=${pageNum}`,
    {
      method: 'GET',
      headers,
      revalidate: 30,
    },
  );
}
