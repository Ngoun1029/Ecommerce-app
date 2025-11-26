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

export async function GET(req: Request) {
  const forbid = await ensureSellerRole();
  if (forbid) return forbid;

  try {
    const url = new URL(req.url);
    const page = Number.parseInt(url.searchParams.get('page') || '1', 10);
    const perPage = Number.parseInt(url.searchParams.get('per_page') || '16', 10);
    const headers = await getAuthHeaders({ Accept: 'application/json' });
    const backendPath = `/seller/products?page=${page}&per_page=${perPage}`;
    const data = await apiRequest<unknown>(backendPath, {
      method: 'GET',
      headers,
      revalidate: 15,
      suppressError: true,
      fallback: { data: [] },
    });
    return NextResponse.json(data);
  } catch (err) {
    console.error('GET /api/sellers/products error', err);
    return NextResponse.json(
      { ok: false, status: 'error', message: 'Internal error' },
      { status: 500 },
    );
  }
}

export async function POST(req: Request) {
  const forbid = await ensureSellerRole();
  if (forbid) return forbid;

  try {
    const headers = await getAuthHeaders({ Accept: 'application/json' });
    const contentType = req.headers.get('content-type') || '';
    const body = contentType.includes('multipart/form-data')
      ? await req.formData()
      : await req.json().catch(() => ({}));

    const data = await apiRequest<unknown>('/seller/products', {
      method: 'POST',
      headers,
      body,
    });
    return NextResponse.json(data);
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error('POST /api/sellers/products error', msg);
    // Forward backend message when possible to aid debugging on the client
    return NextResponse.json({ ok: false, status: 'error', message: msg }, { status: 502 });
  }
}
