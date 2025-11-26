import { NextResponse } from 'next/server';
import { searchProducts } from '@/services/products';
import { toPublicProduct } from '@/types/PublicProduct';

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const page = Math.max(1, Number(searchParams.get('page') || '1'));
    const per_page = Math.max(1, Number(searchParams.get('per_page') || '16'));
    const search = searchParams.get('search') || undefined;
    const category_id = searchParams.get('category_id') || undefined;
    const min_price = searchParams.get('min_price') || undefined;
    const max_price = searchParams.get('max_price') || undefined;

    const { products, metadata } = await searchProducts({
      search,
      category_id,
      min_price,
      max_price,
      page,
      per_page,
    });
    const safe = products.map(toPublicProduct);
    return NextResponse.json({ ok: true, data: safe, metadata });
  } catch (err) {
    console.error('GET /api/product/search error', err);
    return NextResponse.json(
      { ok: false, error: { code: 'INTERNAL', message: 'Internal error' } },
      { status: 500 },
    );
  }
}
