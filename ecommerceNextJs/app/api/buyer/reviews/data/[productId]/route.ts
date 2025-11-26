import { NextResponse } from 'next/server';
import { getProductReviews } from '@/services/buyer';

export async function GET(req: Request, ctx: any) {
  try {
    // Try to resolve productId from ctx.params (may be a Promise in App Router)
    let productId: string | undefined;
    try {
      if (ctx && ctx.params) {
        const p = await ctx.params;
        productId = p?.productId ?? undefined;
      }
    } catch {}

    // Fallback: extract productId from request URL path (safe string parse)
    if (!productId) {
      try {
        const pathOnly = String(req.url).split('?')[0];
        const segs = pathOnly.split('/').filter(Boolean);
        const idx = segs.findIndex((s) => s === 'data');
        if (idx >= 0 && segs.length > idx + 1) productId = segs[idx + 1];
      } catch {}
    }

    // Parse query string safely from request URL string
    const raw = String(req.url || '');
    const qs = raw.includes('?') ? raw.split('?')[1] : '';
    const q = new URLSearchParams(qs);
    const page = Number(q.get('page') ?? 1) || 1;
    const per_page = Number(q.get('per_page') ?? 15) || 15;

    if (!productId) return NextResponse.json({ error: 'missing productId' }, { status: 400 });

    const res = await getProductReviews(productId, page, per_page);
    return NextResponse.json({ status: 'success', data: res.items, metadata: res.metadata });
  } catch (err: any) {
    // Log error server-side to help debugging why this route fails from the client
    try {
      console.error('[api/buyer/reviews/data] error:', err?.message ?? err);
      if (err?.stack) console.error(err.stack);
    } catch {}
    return NextResponse.json(
      { error: String(err?.message || err || 'Fetch reviews failed'), stack: String((err && err.stack) || '') },
      { status: 500 },
    );
  }
}
