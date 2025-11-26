import { NextResponse } from 'next/server';
import { getProductById } from '@/services/products';
import { toPublicProduct } from '@/types/PublicProduct';

interface Params {
  params: Promise<{ id: string }>;
}

export async function GET(_: Request, ctx: Params) {
  try {
    const { id } = await ctx.params;
    const product = await getProductById(id);
    if (!product) {
      return NextResponse.json(
        { ok: false, error: { code: 'NOT_FOUND', message: 'Product not found' } },
        { status: 404 },
      );
    }
    return NextResponse.json({ ok: true, data: toPublicProduct(product) });
  } catch (err) {
    console.error('GET /api/product/detail/:id error', err);
    return NextResponse.json(
      { ok: false, error: { code: 'INTERNAL', message: 'Internal error' } },
      { status: 500 },
    );
  }
}
