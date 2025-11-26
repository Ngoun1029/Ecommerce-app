import { NextRequest, NextResponse } from 'next/server';
import { updateAddress, deleteAddress, listAddresses } from '@/services/buyer';
import { getAuthHeaders } from '@/services/_auth';
import { apiRequest } from '@/lib/request';

// GET /api/account/addresses/:id - fetch a single address by id (best-effort via list+find)
export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  if (!id) return NextResponse.json({ error: 'Missing id' }, { status: 400 });
  try {
    // Prefer direct backend detail if available, per backend contract hint (/api/auth/addresses/{id})
    try {
      const headers = await getAuthHeaders({ Accept: 'application/json' });
      const tries = [
        `/api/auth/addresses/${id}`,
        `/auth/addresses/${id}`,
        `/api/profile/addresses/${id}`,
        `/profile/addresses/${id}`,
      ];
      for (const p of tries) {
        const res = await apiRequest<any>(p, {
          headers,
          suppressError: true,
          fallback: null,
          cache: 'no-store',
        });
        const data = (res as any)?.data ?? (res as any)?.address ?? res;
        if (data && typeof data === 'object') {
          return NextResponse.json({ address: data });
        }
      }
    } catch {}

    // Fallback: list and find by id if no dedicated detail endpoint
    const all = await listAddresses();
    const one = Array.isArray(all)
      ? all.find((a: any) => String(a?.id) === String(id))
      : null;
    if (!one) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    return NextResponse.json({ address: one });
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}

// PUT /api/account/addresses/:id - update address
export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  if (!id) return NextResponse.json({ ok: false, error: 'Missing id' }, { status: 400 });
  try {
    const payload = await req.json().catch(() => ({}));
    const res = await updateAddress(id, payload as any);
    return NextResponse.json(res ?? { ok: true });
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    const m = /apiRequest failed:\s*(\d+)/.exec(msg);
    const status = m ? Math.max(400, Math.min(599, Number(m[1]) || 500)) : 500;
    return NextResponse.json({ ok: false, error: msg }, { status });
  }
}

// DELETE /api/account/addresses/:id - delete address
export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  if (!id) return NextResponse.json({ ok: false, error: 'Missing id' }, { status: 400 });
  try {
    const res = await deleteAddress(id);
    return NextResponse.json(res ?? { ok: true });
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    const m = /apiRequest failed:\s*(\d+)/.exec(msg);
    const status = m ? Math.max(400, Math.min(599, Number(m[1]) || 500)) : 500;
    return NextResponse.json({ ok: false, error: msg }, { status });
  }
}

// NOTE: POST (create) belongs to the collection route at /api/account/addresses
