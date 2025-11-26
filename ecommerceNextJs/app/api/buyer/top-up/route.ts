import { NextResponse } from 'next/server';
import { topUp as topUpService } from '@/services/buyer';

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({}));
    const amount = Number((body as any)?.amount);
    if (!amount || Number.isNaN(amount) || amount <= 0) {
      return NextResponse.json({ error: 'Invalid amount' }, { status: 400 });
    }

    const result = await topUpService(amount);
    return NextResponse.json({ status: 'success', ...result });
  } catch (err: any) {
    return NextResponse.json({ error: String(err?.message || err || 'Top up failed') }, { status: 500 });
  }
}
