import { apiRequest } from '@/lib/request';
import { getAuthHeaders } from '../_auth';

// get category list with this endpoint /api/seller/categories
export async function getSellerCategories(): Promise<any> {
  try {
    const headers = await getAuthHeaders({ Accept: 'application/json' });
    const res = await apiRequest<unknown>('/seller/categories', { headers, revalidate: 30, suppressError: true, fallback: null });
    const data = (res as any)?.data ?? res;
    return data ?? null;
  } catch {
    return null;
  }
}