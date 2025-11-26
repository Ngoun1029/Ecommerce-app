import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { getSellerOrderGraph, getSellerOrderGraphFromItems } from '@/services/sellers/Orders';

async function ensureSellerRole() {
  const jar = await cookies();
  const role = jar.get('user_role')?.value?.toLowerCase();
  if (role !== 'seller') {
    return NextResponse.json({ ok: false, message: 'Seller access required' }, { status: 403 });
  }
  return null;
}

export async function GET() {
  const forbid = await ensureSellerRole();
  if (forbid) return forbid;
  try {
    const primary = await getSellerOrderGraph();
    if (Array.isArray(primary) && primary.length) {
      return NextResponse.json({ ok: true, data: primary });
    }
    const fallback = await getSellerOrderGraphFromItems();
    return NextResponse.json({ ok: true, data: fallback });
  } catch (e) {
    return NextResponse.json({ ok: false, message: 'Failed to build graph' }, { status: 500 });
  }
}
