import { NextResponse } from 'next/server';
import { getBuyerTopUps } from '@/services/buyer';

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const page = Number(searchParams.get('page') || '1');
  const per_page = Number(searchParams.get('per_page') || '15');
  try {
    const { items, metadata } = await getBuyerTopUps(page, per_page);
    return NextResponse.json({ ok: true, data: items, metadata });
  } catch (e) {
    return NextResponse.json({ ok: false, error: 'Failed to load top-up history' }, { status: 500 });
  }
}