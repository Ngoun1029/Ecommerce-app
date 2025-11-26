import { NextResponse } from 'next/server';
import { getBuyerOrders, createBuyerOrder } from '@/services/buyer';
import { apiRequest } from '@/lib/request';

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const page = Number(url.searchParams.get('page') || '1') || 1;
    const per_page = Number(url.searchParams.get('per_page') || '10') || 10;
    const { orders, metadata } = await getBuyerOrders(page, per_page);
    console.log('Fetched buyer orders:', orders.length);
    return NextResponse.json({ ok: true, orders, metadata });
  } catch (err) {
    console.error('Failed to fetch buyer orders', err);
    return NextResponse.json({ ok: false, message: 'Failed to fetch orders' }, { status: 500 });
  }
}

// POST /api/account/orders - create a new buyer order
export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}));
    const items: any[] = Array.isArray(body?.order_items) ? body.order_items : [];
    // Enrich missing fields per backend validation: seller_id and attributes[color/size]
    const enrichedItems = await Promise.all(
      items.map(async (it: any) => {
        const out: any = { ...it };
        let needDetail = false;
        if (out.seller_id === undefined || out.seller_id === null) needDetail = true;
        const hasAttrs = out.attributes && (out.attributes.color || out.attributes.size);
        if (!hasAttrs) needDetail = true;

        if (needDetail && out.product_id != null) {
          try {
            const res = await apiRequest<any>(`/product/detail/${out.product_id}`, {
              headers: { Accept: 'application/json' },
              suppressError: true,
              fallback: null,
              revalidate: 10,
            });
            const data = (res as any)?.data ?? res;
            if (data) {
              if (out.seller_id == null && data.seller_id != null) out.seller_id = data.seller_id;
              // Build minimal attributes if missing using product attributes first option
              if (!hasAttrs && data.attributes) {
                const attrs: any = {};
                if (Array.isArray(data.attributes.color) && data.attributes.color.length) {
                  attrs.color = [String(data.attributes.color[0])];
                }
                if (Array.isArray(data.attributes.size) && data.attributes.size.length) {
                  attrs.size = [String(data.attributes.size[0])];
                }
                if (Object.keys(attrs).length) out.attributes = attrs;
              }
            }
          } catch {
            // ignore, fallback to whatever was provided
          }
        }
        // Final safeguard: backend requires attributes.color and attributes.size as arrays
        const colorOk = Array.isArray(out?.attributes?.color) && out.attributes.color.length > 0;
        const sizeOk = Array.isArray(out?.attributes?.size) && out.attributes.size.length > 0;
        if (!out.attributes || !colorOk || !sizeOk) {
          out.attributes = {
            color: colorOk ? out.attributes!.color : [String(out?.options?.color ?? 'Default')],
            size: sizeOk ? out.attributes!.size : [String(out?.options?.size ?? 'Default')],
          };
        }
        return out;
      }),
    );

    const created = await createBuyerOrder({ ...body, order_items: enrichedItems });
    return NextResponse.json({ ok: true, order: created });
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    // Try to propagate backend status code when present in apiRequest error message
    const m = /apiRequest failed:\s*(\d+)/.exec(msg);
    const status = m ? Math.max(400, Math.min(599, Number(m[1]) || 500)) : 500;
    console.error('Failed to create order', msg);
    return NextResponse.json({ ok: false, error: msg }, { status });
  }
}
