import { NextResponse } from 'next/server';
import { homeCategory } from '@/services/home';

export async function GET() {
  try {
    const data = await homeCategory(300);
    return NextResponse.json({ ok: true, data });
  } catch (err: unknown) {
    console.error('GET /api/home/category error', err);
    return NextResponse.json(
      { ok: false, error: { code: 'INTERNAL', message: 'Internal error' } },
      { status: 500 },
    );
  }
}
