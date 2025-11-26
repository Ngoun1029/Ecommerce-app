import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { searchSellerOrders } from '@/services/sellers/Orders';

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
    const q = url.searchParams.get('search') || '';
    const page = Number.parseInt(url.searchParams.get('page') || '1', 10);
    const perPage = Number.parseInt(url.searchParams.get('per_page') || '16', 10);
    const data = await searchSellerOrders({ search: q, page, perPage });
    return NextResponse.json(data);
  } catch (err) {
    console.error('GET /api/sellers/orders/search error', err);
    const msg = (err && (err as any).message) || '';
    // If the upstream API reported an authentication error, propagate 401 so the
    // client can react (redirect to login).
    if (typeof msg === 'string' && (msg.includes('401') || /unauthenticated/i.test(msg))) {
      return NextResponse.json(
        { ok: false, status: 'unauthenticated', message: 'Unauthenticated' },
        { status: 401 },
      );
    }
    return NextResponse.json(
      { ok: false, status: 'error', message: 'Internal error' },
      { status: 500 },
    );
  }
}
