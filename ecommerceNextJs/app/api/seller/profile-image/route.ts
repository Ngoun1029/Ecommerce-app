import { NextResponse } from 'next/server';
import { uploadProfileImage as uploadSellerImage } from '@/services/sellers/profile';
import { getMe } from '@/services/auth';

async function safeText(res: Response) {
  try {
    return await res.text();
  } catch (e) {
    return '<unable to read body>';
  }
}

export async function POST(req: Request) {
  try {
    const form = await req.formData();
    const image = form.get('image');
    if (!image || !(image instanceof Blob)) {
      return NextResponse.json({ ok: false, message: 'No image file provided' }, { status: 400 });
    }

    try {
      const backendResp = await uploadSellerImage(form);

      const candidate = (obj: any): string | undefined => {
        if (!obj) return undefined;
        if (typeof obj === 'string') return obj;
        for (const k of ['image', 'path', 'url', 'avatar_url']) {
          if (k in obj && obj[k]) return obj[k] as string;
        }
        if (obj.data && typeof obj.data === 'object') {
          for (const k of ['image', 'path', 'url', 'avatar_url']) {
            if (k in obj.data && obj.data[k]) return obj.data[k] as string;
          }
          if (obj.data.user && typeof obj.data.user === 'object') {
            for (const k of ['image', 'avatar_url', 'path', 'url']) {
              if (k in obj.data.user && obj.data.user[k]) return obj.data.user[k] as string;
            }
          }
        }
        if (obj.user && typeof obj.user === 'object') {
          for (const k of ['image', 'avatar_url', 'path', 'url']) {
            if (k in obj.user && obj.user[k]) return obj.user[k] as string;
          }
        }
        return undefined;
      };

      let rawImage = candidate(backendResp);
      let meFallback: any = null;
      if (!rawImage) {
        try {
          const me = await getMe();
          meFallback = me;
          if (me) {
            rawImage = candidate(me as any) as any;
          }
        } catch (e) {
          // ignore
        }
      }

      let normalizedImage: string | undefined = undefined;
      if (rawImage && typeof rawImage === 'string') {
        const rawBase = process.env.NEXT_PUBLIC_BASE_URL || '';
        const base = rawBase.replace(/\/$/, '').replace(/\/api$/i, '');
        const isAbsolute = /^https?:\/\//i.test(rawImage);
        normalizedImage = isAbsolute ? rawImage : `${base.replace(/\/$/, '')}/${rawImage.replace(/^\//, '')}`;
      }

      return NextResponse.json({ ok: true, image: normalizedImage ?? rawImage ?? null, raw: backendResp, me: meFallback });
    } catch (backendErr) {
      console.error('uploadSellerImage threw an error:', backendErr);
      try {
        const maybeRes: any = (backendErr as any)?.response ?? (backendErr as any);
        if (maybeRes && typeof maybeRes === 'object' && 'status' in maybeRes) {
          const status = maybeRes.status;
          const headers = maybeRes.headers ? Object.fromEntries(maybeRes.headers) : {};
          const bodyText = await safeText(maybeRes instanceof Response ? maybeRes : maybeRes);
          console.error('Backend response details:', { status, headers, bodyText });
        }
      } catch (e) {
        console.error('Failed to extract backend error details', e);
      }
      return NextResponse.json({ ok: false, message: 'Backend upload failed' }, { status: 500 });
    }
  } catch (err) {
    console.error('Unexpected error in seller profile-image route', err);
    return NextResponse.json({ ok: false, message: 'Upload failed' }, { status: 500 });
  }
}
