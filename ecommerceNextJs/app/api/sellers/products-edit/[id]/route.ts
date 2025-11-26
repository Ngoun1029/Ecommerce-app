import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { getAuthHeaders } from '@/services/_auth';
import { apiRequest } from '@/lib/request';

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

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const forbid = await ensureSellerRole();
  if (forbid) return forbid;
  try {
    const { id } = await params;
    const headers = await getAuthHeaders({ Accept: 'application/json' });
    // Primary endpoint
    const attempts = [
      `/seller/products-edit/${id}`,
      `/seller/product-edit/${id}`,
      `/seller/products/${id}`,
    ];
    let lastError: unknown = null;
    for (const path of attempts) {
      try {
        const data = await apiRequest<unknown>(path, { headers, suppressError: false });
        return NextResponse.json(data);
      } catch (e) {
        lastError = e;
      }
    }
    throw lastError ?? new Error('All attempts failed');
  } catch (err) {
    console.error('GET /api/sellers/products-edit/[id] error', err);
    return NextResponse.json(
      {
        ok: false,
        status: 'error',
        message: 'Failed to load product edit data',
        detail: String(err),
      },
      { status: 500 },
    );
  }
}
