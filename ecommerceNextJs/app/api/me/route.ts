import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { getMeRaw } from '@/services/auth';

type AnyRec = Record<string, unknown>;

function normalizeUser(input: unknown): AnyRec | null {
  if (!input || typeof input !== 'object') return null;
  const o = input as AnyRec;

  // Many backends wrap user in { data: { user } } or { user }
  const rootCandidate = (() => {
    if ('user' in o && typeof (o as AnyRec).user === 'object') return (o as AnyRec).user as AnyRec;
    if ('data' in o && typeof (o as AnyRec).data === 'object') {
      const d = (o as AnyRec).data as AnyRec;
      if ('user' in d && typeof d.user === 'object') return d.user as AnyRec;
      return d;
    }
    return o;
  })();

  const u = rootCandidate as AnyRec;
  const firstLast = [u['first_name'], u['last_name']].filter(Boolean).join(' ').trim();
  const id = (u['id'] ?? u['user_id'] ?? u['uid'] ?? u['_id']) as number | string | undefined;
  const name =
    (u['name'] as string) ||
    (u['full_name'] as string) ||
    (u['username'] as string) ||
    (u['user_name'] as string) ||
    firstLast ||
    undefined;
  const email = (u['email'] as string) || (u['email_address'] as string) || (u['mail'] as string) || undefined;
  const phone = (u['phone'] as string) || (u['mobile'] as string) || undefined;
  const dob = (u['dob'] as string) || (u['birth_date'] as string) || (u['date_of_birth'] as string) || undefined;
  const genderRaw = (u['gender'] as string) || undefined;
  const g = typeof genderRaw === 'string' ? genderRaw.toLowerCase() : undefined;
  const gender = g === 'male' || g === 'm' ? 'male' : g === 'female' || g === 'f' ? 'female' : g;

  // role can be a string or object with name
  let role: string | undefined = undefined;
  const r = u['role'] as unknown;
  if (typeof r === 'string') role = r.toLowerCase();
  else if (r && typeof r === 'object' && typeof (r as AnyRec).name === 'string') {
    role = ((r as AnyRec).name as string).toLowerCase();
  } else if (typeof (u['role_name'] as unknown) === 'string') {
    role = String(u['role_name']).toLowerCase();
  }

  // image/avatar normalization
  const rawImage = (u['image'] as string) || (u['avatar_url'] as string) || (u['photo'] as string) || undefined;
  let image: string | undefined = rawImage;
  try {
    if (rawImage && typeof rawImage === 'string') {
      const rawBase = process.env.NEXT_PUBLIC_BASE_URL || '';
      const base = rawBase.replace(/\/$/, '').replace(/\/api$/i, '');
      const isAbs = /^https?:\/\//i.test(rawImage);
      image = isAbs ? rawImage : `${base.replace(/\/$/, '')}/${rawImage.replace(/^\//, '')}`;
    }
  } catch {}

  const out: AnyRec = { id, name, email };
  if (phone) out.phone = phone;
  if (dob) out.dob = dob;
  if (gender) out.gender = gender;
  if (role) out.role = role as AnyRec['role'];
  if (image) {
    out.image = image;
    out.avatar_url = image;
  }
  return out;
}

export async function GET(req: NextRequest) {
  try {
    // 1) Try cookie-based /auth/me using shared service (fast path)
    try {
      const raw = await getMeRaw();
      const userCandidate = raw && (raw as AnyRec).data ? ((raw as AnyRec).data as AnyRec).user : raw;
      const u = normalizeUser(userCandidate ?? raw);
      if (u && (u.id || u.email || u.name)) {
        // Ensure client hydration cookies are set even without refresh
        try {
          const isProd = process.env.NODE_ENV === 'production';
          const roleName = (() => {
            const r: any = (u as any)?.role;
            if (typeof r === 'string') return r.toLowerCase();
            if (r && typeof r === 'object' && typeof r.name === 'string') return r.name.toLowerCase();
            const rn: any = (u as any)?.role_name;
            if (typeof rn === 'string') return rn.toLowerCase();
            return undefined;
          })();
          const res = NextResponse.json({ ok: true, user: u });
          if (roleName) {
            res.cookies.set('user_role', roleName, {
              httpOnly: false,
              secure: isProd,
              sameSite: 'lax',
              maxAge: 60 * 60 * 24,
              path: '/',
            });
          }
          try {
            const minimal = {
              id: (u as any).id,
              name: (u as any).name,
              email: (u as any).email,
              role: roleName || 'buyer',
              image: (u as any).image || (u as any).avatar_url || undefined,
              avatar_url: (u as any).avatar_url || (u as any).image || undefined,
            };
            res.cookies.set('session_user', encodeURIComponent(JSON.stringify(minimal)), {
              httpOnly: false,
              secure: isProd,
              sameSite: 'lax',
              maxAge: 60 * 60 * 24,
              path: '/',
            });
          } catch {}
          return res;
        } catch {
          return NextResponse.json({ ok: true, user: u });
        }
      }
    } catch {}

    // 2) Attempt refresh using either incoming Authorization header or httpOnly cookie
    const baseRaw = process.env.API_BASE_URL || process.env.NEXT_PUBLIC_BASE_URL || '';
    const base = baseRaw.replace(/\/$/, '');
    const store = await cookies();
    const incomingAuth = req.headers.get('authorization') || '';
    const tokenRaw = incomingAuth ? incomingAuth.trim() : store.get('access_token')?.value?.trim();
    if (!base || !tokenRaw) {
      // Clear client-side session cookies to force a fresh login when no token is available
      try {
        const res = NextResponse.json({ ok: false, status: 'unauthenticated' }, { status: 200 });
        const isProd = process.env.NODE_ENV === 'production';
        // clear httpOnly access token
        res.cookies.set('access_token', '', { httpOnly: true, secure: isProd, sameSite: 'lax', maxAge: 0, path: '/' });
        // clear client-visible session hints
        res.cookies.set('logged_in', '', { httpOnly: false, secure: isProd, sameSite: 'lax', maxAge: 0, path: '/' });
        res.cookies.set('session_user', '', { httpOnly: false, secure: isProd, sameSite: 'lax', maxAge: 0, path: '/' });
        res.cookies.set('user_role', '', { httpOnly: false, secure: isProd, sameSite: 'lax', maxAge: 0, path: '/' });
        return res;
      } catch {
        return NextResponse.json({ ok: false, status: 'unauthenticated' }, { status: 200 });
      }
    }
    const bearerAuth = /^bearer\s+/i.test(tokenRaw) ? tokenRaw : `Bearer ${tokenRaw}`;

    const refresh = await fetch(`${base}/auth/refresh`, {
      method: 'POST',
      headers: { Authorization: bearerAuth, Accept: 'application/json, application/vnd.api+json' },
      cache: 'no-store',
    }).catch(() => null);

    if (refresh && refresh.ok) {
      const json = (await refresh.json().catch(() => ({}))) as AnyRec;
      const nested = json?.data && typeof json.data === 'object' ? (json.data as AnyRec) : undefined;
      const candidates = [
        typeof json['access_token'] === 'string' ? (json['access_token'] as string) : undefined,
        typeof json['token'] === 'string' ? (json['token'] as string) : undefined,
        nested && typeof nested['access_token'] === 'string' ? (nested['access_token'] as string) : undefined,
        nested && typeof nested['token'] === 'string' ? (nested['token'] as string) : undefined,
      ].filter(Boolean) as string[];
      const newToken = candidates[0];
      if (newToken) {
        const auth2 = /^bearer\s+/i.test(newToken) ? newToken : `Bearer ${newToken}`;
        const meRes = await fetch(`${base}/auth/me`, {
          method: 'GET',
          headers: { Authorization: auth2, Accept: 'application/json, application/vnd.api+json' },
          cache: 'no-store',
        }).catch(() => null);
        if (meRes && meRes.ok) {
          const m = (await meRes.json().catch(() => ({}))) as AnyRec;
          const freshUser = normalizeUser(m);
          if (freshUser) {
            const isProd = process.env.NODE_ENV === 'production';
            const res = NextResponse.json({ ok: true, user: freshUser });
            res.cookies.set('access_token', newToken, {
              httpOnly: true,
              secure: isProd,
              sameSite: 'lax',
              maxAge: 60 * 60 * 24,
              path: '/',
            });
            res.cookies.set('logged_in', '1', {
              httpOnly: false,
              secure: isProd,
              sameSite: 'lax',
              maxAge: 60 * 60 * 24,
              path: '/',
            });
            try {
              const roleName = (() => {
                const r: any = (freshUser as any)?.role;
                if (typeof r === 'string') return r.toLowerCase();
                if (r && typeof r === 'object' && typeof r.name === 'string') return r.name.toLowerCase();
                const rn: any = (freshUser as any)?.role_name;
                if (typeof rn === 'string') return rn.toLowerCase();
                return undefined;
              })();
              if (roleName) {
                res.cookies.set('user_role', roleName, {
                  httpOnly: false,
                  secure: isProd,
                  sameSite: 'lax',
                  maxAge: 60 * 60 * 24,
                  path: '/',
                });
              }
              // Update session_user to keep client and SSR hydrated
              try {
                const minimal = {
                  id: (freshUser as any).id,
                  name: (freshUser as any).name,
                  email: (freshUser as any).email,
                  role: roleName || 'buyer',
                  image: (freshUser as any).image || (freshUser as any).avatar_url || undefined,
                  avatar_url: (freshUser as any).avatar_url || (freshUser as any).image || undefined,
                };
                res.cookies.set('session_user', encodeURIComponent(JSON.stringify(minimal)), {
                  httpOnly: false,
                  secure: isProd,
                  sameSite: 'lax',
                  maxAge: 60 * 60 * 24,
                  path: '/',
                });
              } catch {}
            } catch {}
            return res;
          }
        }
      }
    }

    // Standardize unauthenticated response as 200 to keep client consoles clean
    try {
      const res = NextResponse.json({ ok: false, status: 'unauthenticated' }, { status: 200 });
      const isProd = process.env.NODE_ENV === 'production';
      res.cookies.set('access_token', '', { httpOnly: true, secure: isProd, sameSite: 'lax', maxAge: 0, path: '/' });
      res.cookies.set('logged_in', '', { httpOnly: false, secure: isProd, sameSite: 'lax', maxAge: 0, path: '/' });
      res.cookies.set('session_user', '', { httpOnly: false, secure: isProd, sameSite: 'lax', maxAge: 0, path: '/' });
      res.cookies.set('user_role', '', { httpOnly: false, secure: isProd, sameSite: 'lax', maxAge: 0, path: '/' });
      return res;
    } catch {
      return NextResponse.json({ ok: false, status: 'unauthenticated' }, { status: 200 });
    }
  } catch (err) {
    console.error('me api error', err);
    return NextResponse.json({ ok: false, status: 'error' }, { status: 500 });
  }
}
