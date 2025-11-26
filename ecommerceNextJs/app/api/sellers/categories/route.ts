import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { apiRequest } from '@/lib/request';
import { getAuthHeaders } from '@/services/_auth';

async function ensureSellerRole() {
  const jar = await cookies();
  const role = jar.get('user_role')?.value?.toLowerCase();
  if (role !== 'seller') {
    return NextResponse.json(
      { ok: false, status: 'forbidden', message: 'Seller access required' },
      { status: 403 },
    );
  }
  return null;
}

export async function GET() {
  const forbid = await ensureSellerRole();
  if (forbid) return forbid;
  try {
    const headers = await getAuthHeaders({ Accept: 'application/json' });
    const data = await apiRequest<unknown>('/seller/categories', {
      method: 'GET',
      headers,
      revalidate: 300,
      suppressError: true,
      fallback: { data: [] },
    });
    return NextResponse.json(data);
  } catch (err) {
    console.error('GET /api/sellers/categories error', err);
    return NextResponse.json(
      { ok: false, status: 'error', message: 'Internal error' },
      { status: 500 },
    );
  }
}
