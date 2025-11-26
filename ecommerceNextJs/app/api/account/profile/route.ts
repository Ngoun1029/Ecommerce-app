import { NextRequest, NextResponse } from 'next/server';
import { getBuyerProfile, updateBuyerProfile } from '@/services/buyer';

export async function GET(req: NextRequest) {
  const profile = await getBuyerProfile();
  return NextResponse.json(profile);
}

export async function PATCH(req: NextRequest) {
  try {
    const payload = await req.json();
    // Log payload for debugging (server-only)
    // Avoid logging sensitive fields in production.
    console.debug('[api/account/profile] PATCH payload:', JSON.stringify(payload));
    const ok = await updateBuyerProfile(payload);
    return NextResponse.json({ ok });
  } catch (e) {
    console.error('[api/account/profile] updateBuyerProfile failed:', e);
    return NextResponse.json({ ok: false, error: String(e) }, { status: 500 });
  }
}
