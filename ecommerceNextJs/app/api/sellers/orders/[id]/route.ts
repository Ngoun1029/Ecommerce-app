import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { orderDetail } from '@/services/sellers/Orders';

async function ensureSellerRole() {
  const jar = await cookies();
  const role = jar.get('user_role')?.value?.toLowerCase();
  if (role !== 'seller') {
    return NextResponse.json({ ok: false, message: 'Seller access required' }, { status: 403 });
  }
  return null;
}

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const forbid = await ensureSellerRole();
  if (forbid) return forbid;
  try {
    const { id } = await params;
    if (!id) return NextResponse.json({ ok: false, message: 'Order ID required' }, { status: 400 });
    console.log('[API /api/sellers/orders/:id] incoming id:', id);
    const data = await orderDetail(Number(id));
    console.log('[API /api/sellers/orders/:id] service result:', data ? 'FOUND' : 'NULL');
    if (!data) return NextResponse.json({ ok: false, message: 'Not found' }, { status: 404 });
    return NextResponse.json({ ok: true, order: data });
  } catch (e: any) {
    console.error('[API /api/sellers/orders/:id] error:', e);
    return NextResponse.json({ ok: false, message: String(e?.message || e) }, { status: 500 });
  }
}
