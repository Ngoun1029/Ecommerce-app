import { NextResponse } from 'next/server';
import { getProductList } from '@/services/products';
import { toPublicProduct } from '@/types/PublicProduct';

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const page = Math.max(1, Number(searchParams.get('page') || '1'));
    const per_page = Math.max(1, Number(searchParams.get('per_page') || '15'));
    const { products, metadata } = await getProductList(page, per_page);
    const safe = products.map(toPublicProduct);
    return NextResponse.json({ ok: true, data: safe, metadata });
  } catch (err) {
    console.error('GET /api/product/list error', err);
    return NextResponse.json(
      { ok: false, error: { code: 'INTERNAL', message: 'Internal error' } },
      { status: 500 },
    );
  }
}
