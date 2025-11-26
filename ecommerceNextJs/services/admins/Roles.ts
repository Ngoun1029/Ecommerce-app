import { AddRolePayload, EditRolePayload, RolesResponse } from '@/types/admins/Roles';
import { getAuthHeaders } from '../_auth';
import { apiRequest } from '@/app/lib/request';

export async function getRolesList(
  perPage: number | string,
  page: number | string,
): Promise<RolesResponse> {
  const headers = await getAuthHeaders({ Accept: 'application/json' });
  const perPageNum = Number(perPage) ?? 15;
  const pageNum = Number(page) ?? 1;
  return await apiRequest<RolesResponse>(`/admin/roles?per_page=${perPageNum}&page=${pageNum}`, {
    method: 'GET',
    headers,
    revalidate: 30,
  });
}

export async function addRoles(payload: AddRolePayload): Promise<void> {
  const headers = await getAuthHeaders({ Accept: 'application/json' });
  return await apiRequest<void>(`/admin/roles`, {
    method: 'POST',
    headers,
    body: JSON.stringify(payload),
  });
}

export async function editRoles(payload: EditRolePayload): Promise<void> {
  const headers = await getAuthHeaders({
    Accept: 'application/json',
    'Content-Type': 'application/json',
  });
  return await apiRequest<void>(`/admin/roles/${payload.id}`, {
    method: 'PATCH',
    headers,
    body: JSON.stringify({
      name: payload.name,
      description: payload.description,
    }),
  });
}

export async function deleteRoles(roleId: number): Promise<void> {
  const headers = await getAuthHeaders({ Accept: 'application/json' });
  return await apiRequest<void>(`/admin/roles/${roleId}`, {
    method: 'DELETE',
    headers,
  });
}
