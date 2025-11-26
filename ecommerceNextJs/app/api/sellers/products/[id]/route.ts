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

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const forbid = await ensureSellerRole();
  if (forbid) return forbid;
  try {
    const { id } = await params;
    const headers = await getAuthHeaders({ Accept: 'application/json' });
    const data = await apiRequest<unknown>(`/seller/products/${id}`, {
      method: 'GET',
      headers,
      revalidate: 30,
      suppressError: true,
      fallback: { data: null },
    });
    return NextResponse.json(data);
  } catch (err: unknown) {
    console.error('GET /api/sellers/products/[id] error', err);
    return NextResponse.json(
      { ok: false, status: 'error', message: 'Internal error' },
      { status: 500 },
    );
  }
}

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const forbid = await ensureSellerRole();
  if (forbid) return forbid;
  try {
    const { id } = await params;
    const body = await req.json().catch(() => ({}));
    const headers = await getAuthHeaders({ Accept: 'application/json' });
    try {
      const data = await apiRequest<unknown>(`/seller/products/${id}`, {
        method: 'PUT',
        headers,
        body,
      });
      return NextResponse.json(data);
    } catch {
      // Fallback to legacy endpoint if backend expects /products-update/:id
      const legacy = await apiRequest<unknown>(`/seller/products-update/${id}`, {
        method: 'PUT',
        headers,
        body,
      });
      return NextResponse.json(legacy);
    }
  } catch (err: unknown) {
    console.error('PUT /api/sellers/products/[id] error', err);
    return NextResponse.json(
      { ok: false, status: 'error', message: 'Internal error' },
      { status: 500 },
    );
  }
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const forbid = await ensureSellerRole();
  if (forbid) return forbid;
  try {
    const { id } = await params;
    const headers = await getAuthHeaders({ Accept: 'application/json' });
    const data = await apiRequest<unknown>(`/seller/products/${id}`, { method: 'DELETE', headers });
    return NextResponse.json(data);
  } catch (err: unknown) {
    console.error('DELETE /api/sellers/products/[id] error', err);
    return NextResponse.json(
      { ok: false, status: 'error', message: 'Internal error' },
      { status: 500 },
    );
  }
}
