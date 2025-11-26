import { NextResponse } from 'next/server';
import { apiRequest } from '@/lib/request';
import { getAuthHeaders } from '@/services/_auth';

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({}));
    const description = body?.description ?? '';
    if (!description || String(description).trim().length === 0) {
      return NextResponse.json({ error: 'description required' }, { status: 400 });
    }

    const headers = await getAuthHeaders({ Accept: 'application/json' });
    const res = await apiRequest<any>('/request-as-seller', {
      method: 'POST',
      headers,
      body: { description },
      suppressError: true,
      fallback: null,
    });

    // Normalize success response
    const data = (res as any)?.data ?? res;
    return NextResponse.json({ ok: true, data });
  } catch (err: any) {
    console.error('request-as-seller proxy error', err);
    return NextResponse.json({ ok: false, error: String(err?.message ?? err) }, { status: 500 });
  }
}
