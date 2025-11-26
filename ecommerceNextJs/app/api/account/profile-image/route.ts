import { NextResponse } from 'next/server';
import { uploadProfileImage } from '@/services/buyer';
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

    // Debug: log received keys and a quick summary of file blobs
    for (const key of form.keys()) {
      const value = form.get(key);
      if (value instanceof Blob) {
        // Blob doesn't expose name/size directly on some runtimes; use any
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const asAny: any = value as any;
        console.log('FormData key:', key, 'blob size:', asAny?.size ?? '<unknown>', 'type:', asAny?.type ?? '<unknown>');
      } else {
        console.log('FormData key:', key, 'type:', typeof value);
      }
    }

    const image = form.get('image');
    if (!image || !(image instanceof Blob)) {
      console.error('No image file provided or not a Blob');
      return NextResponse.json({ ok: false, message: 'No image file provided' }, { status: 400 });
    }

    // Call the centralized buyer service which targets the backend.
    // The service now returns the parsed backend response (JSON or text).
    try {
      const backendResp = await uploadProfileImage(form);

      // Try to extract an image path from common backend shapes
      const candidate = (obj: any): string | undefined => {
        if (!obj) return undefined;
        // Common locations: data.image, data.user.image, image, path, url, user.image, avatar_url
        const tryKeys = [
          'image',
          'path',
          'url',
          'avatar_url',
          'data',
          'user',
        ];
        // If backendResp is a string, return it
        if (typeof obj === 'string') return obj;
        if (typeof obj !== 'object') return undefined;
        // Direct keys
        for (const k of ['image', 'path', 'url', 'avatar_url']) {
          if (k in obj && obj[k]) return obj[k] as string;
        }
        // Nested shapes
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

      // If backend upload response did not include an image path, attempt to
      // fetch the current user from the backend (GET /auth/me) which some
      // servers update synchronously on image upload. This avoids requiring
      // a separate client GET and lets callers show the persisted avatar
      // immediately. Return the `me` object in the response so callers can
      // inspect whether the backend actually persisted the image.
      let meFallback: any = null;
      if (!rawImage) {
        try {
          const me = await getMe();
          meFallback = me;
          if (me) {
            // coerce to any for extraction
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            rawImage = candidate(me as any) as any;
          }
        } catch (e) {
          console.error('Failed to fallback to getMe() after upload', e);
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
      // If the buyer service throws, attempt to gather any details it attached (if it returned a Response)
      console.error('uploadProfileImage threw an error:', backendErr);
      try {
        // Some implementations may throw an object with a `.response` shape we attached earlier
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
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
    console.error('Unexpected error in profile-image route', err);
    return NextResponse.json({ ok: false, message: 'Upload failed' }, { status: 500 });
  }
}
