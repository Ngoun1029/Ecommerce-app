import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { apiRequest } from '@/lib/request';
import { getAuthHeaders } from '@/services/_auth';

async function ensureSellerRole() {
  const jar = await cookies();
  const role = jar.get('user_role')?.value?.toLowerCase();
  if (role !== 'seller') {
    return NextResponse.json(
      { ok: false, status: 'forbidden', message: 'Seller access required' },
      { status: 403 },
    );
  }
  return null;
}

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const forbid = await ensureSellerRole();
  if (forbid) return forbid;
  try {
    const { id } = await params;
    const headers = await getAuthHeaders({ Accept: 'application/json' });
    const form = await req.formData();
    // Pass-through only the fields the backend expects:
    // - current_image[]: keys to DELETE
    // - image[]: files to ADD
    const out = new FormData();
    for (const [k, v] of form.entries()) {
      if (k === 'current_image[]' || k === 'image[]') {
        // v may be string or File; append as-is
        out.append(k, v as unknown as string | File | Blob);
      }
    }
    // Collect simple debug info (counts only) to aid troubleshooting
    const currentImages = out.getAll('current_image[]');
    const newImages = out.getAll('image[]');
    // Updated backend primary endpoint (renamed): /api/seller/products-update-image/:id
    // Keep legacy variants as fallbacks while rollout stabilizes.
    const attempts = [
      `/seller/products-update-image/${id}`, // new primary
      `/seller/products-image/${id}`, // legacy
      `/seller/product-image/${id}`, // legacy variant
      `/seller/products-images/${id}`, // legacy plural variant
      `/seller/products/image/${id}`, // older nested variant
    ];
    const errors: Array<{ path: string; error: string }> = [];
    // Try primary endpoint, then variants
    for (const path of attempts) {
      try {
        const data = await apiRequest<unknown>(path, {
          method: 'POST',
          headers,
          body: out,
          suppressError: false,
        });
        return NextResponse.json(data);
      } catch (e: unknown) {
        const msg = e instanceof Error ? e.message : String(e);
        errors.push({ path, error: msg });
      }
    }
    return NextResponse.json(
      {
        ok: false,
        status: 'error',
        message: 'All image update endpoint attempts failed',
        attempts,
        errors,
        payload: {
          current_image_count: currentImages.length,
          image_count: newImages.length,
          current_image_sample: currentImages.slice(0, 5),
        },
      },
      { status: 502 },
    );
  } catch (err) {
    console.error('POST /api/sellers/products-image/[id] error', err);
    return NextResponse.json(
      { ok: false, status: 'error', message: 'Failed to update images', detail: String(err) },
      { status: 500 },
    );
  }
}
