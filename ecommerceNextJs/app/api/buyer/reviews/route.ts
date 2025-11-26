import { NextResponse } from 'next/server';
import { postReview } from '@/services/buyer';

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({}));
    const product_id = (body as any)?.product_id;
    const rating = Number((body as any)?.rating ?? 0);
    const comment = (body as any)?.comment ?? '';

    if (!product_id || !rating || !String(comment).trim()) {
      return NextResponse.json({ error: 'product_id, rating and comment are required' }, { status: 400 });
    }

    const result = await postReview({ product_id, rating, comment });
    return NextResponse.json({ status: 'success', result });
  } catch (err: any) {
    return NextResponse.json({ error: String(err?.message || err || 'Post review failed') }, { status: 500 });
  }
}
