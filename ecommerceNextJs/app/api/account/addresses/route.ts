import { NextRequest, NextResponse } from 'next/server';
import { listAddresses, addAddress } from '@/services/buyer';

// GET /api/account/addresses - list current user's addresses
export async function GET() {
  try {
    const addresses = await listAddresses();
    return NextResponse.json({ addresses });
  } catch (e) {
    return NextResponse.json({ addresses: [], error: String(e) }, { status: 500 });
  }
}

// POST /api/account/addresses - create a new address
export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const res = await addAddress(body);
    return NextResponse.json(res ?? { ok: true });
  } catch (e) {
    // try to propagate backend status code when possible
    const msg = e instanceof Error ? e.message : String(e);
    const m = /apiRequest failed:\s*(\d+)/.exec(msg);
    const status = m ? Math.max(400, Math.min(599, Number(m[1]) || 500)) : 500;
    return NextResponse.json({ ok: false, error: msg }, { status });
  }
}


