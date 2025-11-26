import { NextResponse } from 'next/server';
import { homeBanners } from '@/services/home';

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const revalidate = Number(searchParams.get('revalidate') || '300');
    const data = await homeBanners(Number.isFinite(revalidate) ? revalidate : 300);
    return NextResponse.json({ ok: true, data });
  } catch (err) {
    console.error('GET /api/home/banners error', err);
    return NextResponse.json(
      { ok: false, error: { code: 'INTERNAL', message: 'Internal error' } },
      { status: 500 },
    );
  }
}
