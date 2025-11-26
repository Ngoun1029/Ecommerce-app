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

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const forbid = await ensureSellerRole();
  if (forbid) return forbid;
  try {
    const { id } = await params;
    const headers = await getAuthHeaders({
      'Content-Type': 'application/json',
      Accept: 'application/json',
    });
    const body = await req.json().catch(() => ({}));
    const attempts = [
      `/seller/products-attribute-update/${id}`,
      `/seller/product-attribute-update/${id}`,
      `/seller/products/attribute-update/${id}`,
    ];
    let lastError: unknown = null;
    for (const path of attempts) {
      try {
        const data = await apiRequest<unknown>(path, {
          method: 'POST',
          headers,
          body,
          suppressError: false,
        });
        return NextResponse.json(data);
      } catch (e) {
        lastError = e;
      }
    }
    throw lastError ?? new Error('All attempts failed');
  } catch (err) {
    console.error('POST /api/sellers/products-attribute-update/[id] error', err);
    return NextResponse.json(
      { ok: false, status: 'error', message: 'Failed to update attributes', detail: String(err) },
      { status: 500 },
    );
  }
}
