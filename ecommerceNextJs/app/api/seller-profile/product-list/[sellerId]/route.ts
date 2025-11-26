import { NextResponse, NextRequest } from 'next/server';
import { apiRequest } from '@/lib/request';

export async function GET(req: NextRequest, ctx: { params: Promise<{ sellerId: string }> }) {
  try {
    const params = await ctx.params;
    const sellerId = params?.sellerId ?? null;
    if (!sellerId) return NextResponse.json({ error: 'missing sellerId' }, { status: 400 });

    // Preserve query string (page, per_page, etc.) from the incoming request
    const url = new URL(req.url);
    const qs = url.search ? `?${url.searchParams.toString()}` : '';

    const path = `/seller-profile/product-list/${sellerId}${qs}`;
    const res = await apiRequest<any>(path, {
      headers: { Accept: 'application/json' },
      revalidate: 60,
      suppressError: true,
      fallback: { data: [], metadata: null },
    });

    const data = (res as any)?.data ?? (res as any)?.items ?? res ?? [];
    const metadata = (res as any)?.metadata ?? (res as any)?.meta ?? null;
    return NextResponse.json({ data, metadata });
  } catch (err: any) {
    console.error('proxy seller product-list error', err);
    return NextResponse.json({ error: String(err?.message ?? err), data: [], metadata: null }, { status: 500 });
  }
}
