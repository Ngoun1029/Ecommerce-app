import { NextResponse } from 'next/server';
import { getBuyerTopUpDetail } from '@/services/buyer';

// Conform to Next.js dynamic route context (await context before accessing params)
export async function GET(_req: Request, context: any) {
  try {
    const resolved = await context; // handles promise or plain object
    const id = resolved?.params?.id;
    if (!id) return NextResponse.json({ ok: false, error: 'Missing id param' }, { status: 400 });
    const detail = await getBuyerTopUpDetail(id);
    if (!detail) return NextResponse.json({ ok: false, error: 'Not found' }, { status: 404 });
    return NextResponse.json({ ok: true, data: detail });
  } catch (e: any) {
    return NextResponse.json({ ok: false, error: e?.message || 'Failed to load top-up detail' }, { status: 500 });
  }
}