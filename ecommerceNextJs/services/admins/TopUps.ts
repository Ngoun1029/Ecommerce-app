import { apiRequest } from '@/app/lib/request';
import { getAuthHeaders } from '../_auth';
import { TopUpsDetailResponse, TopUpsResponse } from '@/types/admins/TopUps';

export async function getTopUps(per_page: number, page: number): Promise<TopUpsResponse> {
  const headers = await getAuthHeaders();
  return await apiRequest<TopUpsResponse>(`/admin/top-up/data?per_page=${per_page}0&page=${page}`, {
    method: 'GET',
    headers,
    revalidate: 30,
  });
}

export async function getTopUpsDetail(id: number): Promise<TopUpsDetailResponse> {
  const headers = await getAuthHeaders();
  return await apiRequest<TopUpsDetailResponse>(`/admin/top-up/detail/${id}`, {
    method: 'GET',
    headers,
    revalidate: 30,
  });
}

