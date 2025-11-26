import { NextRequest, NextResponse } from 'next/server';
import { apiRequest } from '@/lib/request';

export async function GET(req: NextRequest, ctx: { params: Promise<{ sellerId: string }> }) {
  try {
    const params = await ctx.params;
    const sellerId = params?.sellerId ?? null;
    if (!sellerId) return NextResponse.json({ error: 'missing sellerId' }, { status: 400 });

    // Proxy to backend seller-profile endpoint
    const path = `/seller-profile/${sellerId}`;
    const res = await apiRequest<any>(path, {
      headers: { Accept: 'application/json' },
      revalidate: 300,
      suppressError: true,
      fallback: null,
    });

    const data = (res as any)?.data ?? res ?? null;
    if (!data) return NextResponse.json({ error: 'not found' }, { status: 404 });
    return NextResponse.json(data);
  } catch (err: any) {
    console.error('proxy seller profile error', err);
    return NextResponse.json({ error: String(err?.message ?? err) }, { status: 500 });
  }
}
