import { NextResponse } from 'next/server';
import { getBuyerOrderDetail } from '@/services/buyer';
import { getAuthHeaders } from '@/services/_auth';
import { apiRequest } from '@/lib/request';

// GET /api/account/orders/[id] - get single order detail for current user
export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    if (!id) return NextResponse.json({ ok: false, error: 'Missing id' }, { status: 400 });
    // First try the server helper
    let order: any | null = await getBuyerOrderDetail(id).catch(() => null);
    // console.log('Order detail fetched via helper:', order);
    // If empty object or null, try a direct call and normalize various shapes
    if (!order || (order && typeof order === 'object' && Object.keys(order).length === 0)) {
      const headers = await getAuthHeaders({ Accept: 'application/json' });
      const res = await apiRequest<unknown>(`/buyer/orders/detail/${id}` as string, {
        headers,
        suppressError: true,
        fallback: null,
      });
      const root = (res as any) ?? {};
      let ord = root?.data ?? root?.order ?? root?.detail ?? root ?? {};
      // Common nesting: { data: { order: {...}, order_items: [...] } }
      if (ord && typeof ord === 'object' && 'order' in ord && !('id' in ord)) {
        ord = (ord as any).order;
      }
      // Attach items from various possible locations
      const items =
        ord?.order_items ??
        ord?.order_item ??
        root?.order_items ??
        root?.items ??
        (root?.data && (root as any).data?.order_items) ??
        [];
      if (!ord.order_items && Array.isArray(items)) (ord as any).order_items = items;
      // Normalize total field
      if (ord.total_amount === undefined && ord.total !== undefined) ord.total_amount = ord.total;
      order = ord;
    }
    if (!order) return NextResponse.json({ ok: false, error: 'Not found' }, { status: 404 });
    return NextResponse.json({ ok: true, order });
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    return NextResponse.json({ ok: false, error: msg }, { status: 500 });
  }
}
