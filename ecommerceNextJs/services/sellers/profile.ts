
import { apiRequest } from '@/app/lib/request';
import { getAuthHeaders } from '../_auth';

export async function uploadProfileImage(form: FormData): Promise<any> {
  const headers = await getAuthHeaders({ Accept: 'application/json' });
  const paths = ['/seller/profile-image-update'];
  let lastErr: unknown = null;
  for (const p of paths) {
    try {
      return await apiRequest<any>(p, { method: 'POST', headers, body: form });
    } catch (e) {
      lastErr = e;
    }
  }
  throw lastErr ?? new Error('Upload failed');
}