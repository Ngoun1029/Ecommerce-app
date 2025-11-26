import { apiRequest } from '@/app/lib/request';
import { getAuthHeaders } from '../_auth';
import { UsersResponse } from '@/types/admins/Users';

export async function getUsersList(
  perPage: number | string,
  page: number | string,
): Promise<UsersResponse> {
  const headers = await getAuthHeaders({ Accept: 'application/json' });
  const perPageNum = Number(perPage) ?? 15;
  const pageNum = Number(page) ?? 1;
  return await apiRequest<UsersResponse>(
    `/admin/users/data?per_page=${perPageNum}&page=${pageNum}`,
    {
      method: 'GET',
      headers,
      revalidate: 30,
    },
  );
}

export async function banUser(userId: number): Promise<void> {
  const headers = await getAuthHeaders({ Accept: 'application/json' });
  return await apiRequest<void>(`/admin/users/${userId}/ban`, {
    method: 'PUT',
    headers,
  });
}

export async function unbanUser(userId: number): Promise<void> {
  const headers = await getAuthHeaders({ Accept: 'application/json' });
  return await apiRequest<void>(`/admin/users/${userId}/unban`, {
    method: 'PUT',
    headers,
  });
}
