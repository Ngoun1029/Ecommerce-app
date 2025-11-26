import { apiRequest } from '@/app/lib/request';
import { BannersResponse, EditBannerRequest } from '@/types/admins/Banners';
import { getAuthHeaders } from '../_auth';

export async function getBannersList(
  perPage: number | string,
  page: number | string,
): Promise<BannersResponse> {
  const headers = await getAuthHeaders({ Accept: 'application/json' });
  const perPageNum = Number(perPage) ?? 15;
  const pageNum = Number(page) ?? 1;
  return await apiRequest<BannersResponse>(
    `/admin/banners?per_page=${perPageNum}&page=${pageNum}`,
    {
      method: 'GET',
      headers,
      revalidate: 30,
    },
  );
}
export async function addBanners(payload: { banners: any[] }): Promise<void> {
  const headers = await getAuthHeaders({
    Accept: 'application/json',
    'Content-Type': 'application/json',
  });
  return await apiRequest<void>('/admin/banners', {
    method: 'POST',
    headers,
    body: JSON.stringify(payload),
  });
}

export async function editBanners(id: number | string, payload: EditBannerRequest): Promise<void> {
  const headers = await getAuthHeaders({
    Accept: 'application/json',
    'Content-Type': 'application/json',
  });
  return await apiRequest<void>(`/admin/banners/${id}`, {
    method: 'PUT',
    headers,
    body: JSON.stringify(payload),
  });
}

export async function deleteBanners(id: number): Promise<void> {
  const headers = await getAuthHeaders({
    Accept: 'application/json',
    'Content-Type': 'application/json',
  });
  return await apiRequest<void>(`/admin/banners/${id}`, {
    method: 'DELETE',
    headers,
  });
}
