import { apiRequest } from '@/app/lib/request';
import { getAuthHeaders } from '../_auth';
import { BuyersResponse } from '@/types/admins/Buyers';

export async function getBuyersList(
  perPage: number | string,
  page: number | string,
): Promise<BuyersResponse> {
  const headers = await getAuthHeaders({ Accept: 'application/json' });
  const perPageNum = Number(perPage) ?? 15;
  const pageNum = Number(page) ?? 1;
  return await apiRequest<BuyersResponse>(
    `/admin/buyers/data?per_page=${perPageNum}&page=${pageNum}`,
    {
      method: 'GET',
      headers,
      revalidate: 30,
    },
  );
}
