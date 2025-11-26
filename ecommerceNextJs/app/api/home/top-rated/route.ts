import { NextResponse } from 'next/server';
import { getHomeTopRated } from '@/services/home';
import { toPublicProduct } from '@/types/PublicProduct';

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const revalidate = Number(searchParams.get('revalidate') || '300');
    const data = await getHomeTopRated(Number.isFinite(revalidate) ? revalidate : 300);
    const safe = Array.isArray(data) ? data.map(toPublicProduct) : [];
    return NextResponse.json({ ok: true, data: safe });
  } catch (err) {
    console.error('GET /api/home/top-rated error', err);
    return NextResponse.json(
      { ok: false, error: { code: 'INTERNAL', message: 'Internal error' } },
      { status: 500 },
    );
  }
}
