// get seller dashboard data with this endpoint /api/seller/dashboard and this resp 
import { apiRequest } from '@/lib/request';
import { getAuthHeaders } from '../_auth';
import type { Dashboard } from '@/types/sellers/Dashboard';

export async function getSellerDashboard(): Promise<Dashboard | null> {
  try {
    const headers = await getAuthHeaders({ Accept: 'application/json' });
    const res = await apiRequest<unknown>('/seller/dashboard', { headers, revalidate: 30, suppressError: true, fallback: null });
    const data = (res as any)?.data ?? res;
    return data ?? null;
  } catch {
    return null;
  }
}
