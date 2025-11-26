import { apiRequest } from '@/app/lib/request';
import { getAuthHeaders } from '../_auth';
import { OverviewResponse } from '@/types/admins/overviews';

export async function getAdminsOverview(): Promise<OverviewResponse> {
  const headers = await getAuthHeaders({ Accept: 'application/json' });
  return await apiRequest<OverviewResponse>(`/admin/admin-dashboard`, {
    method: 'GET',
    headers,
    revalidate: 30,
  });
}
