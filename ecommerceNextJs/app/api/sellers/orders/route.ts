import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { get } from 'http';
import { getOrdersList } from '@/services/sellers/Orders';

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
    const data = await getOrdersList(page, perPage);
    return NextResponse.json(data);
  } catch (err) {
    console.error('GET /api/sellers/orders error', err);
    return NextResponse.json(
      { ok: false, status: 'error', message: 'Internal error' },
      { status: 500 },
    );
  }
}
