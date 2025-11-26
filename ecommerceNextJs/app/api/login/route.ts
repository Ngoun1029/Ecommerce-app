import { NextResponse } from 'next/server';
import { login, type LoginResponse } from '@/services/auth';

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({}));
    const { email, password, role, remember } = body as {
      email?: string;
      password?: string;
      role?: 'admin' | 'seller' | 'buyer';
      remember?: boolean;
    };

    if (!email || !password) {
      return NextResponse.json(
        { verified: false, status: 'error', message: 'Missing credentials' },
        { status: 400 },
      );
    }

    let data: LoginResponse | null = null;
    try {
      data = await login(email, password);
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      console.error('login service error', message);
      const isAuthFailure = /401|unauthori(s|z)ed/i.test(message);
      const isConfigError = /API base URL not configured/i.test(message);
      const isAbort = /AbortError|aborted|The operation was aborted/i.test(message);
      const baseMsg = isAuthFailure
        ? 'Invalid email or password'
        : isConfigError
          ? 'Login service unavailable: API base URL not configured'
          : isAbort
            ? 'Login upstream timeout'
            : 'Login service unavailable';
      const extra = process.env.NODE_ENV !== 'production' ? ` (${message})` : '';
      return NextResponse.json(
        {
          ok: false,
          status: 'error',
          message: baseMsg + extra,
        },
        { status: isAuthFailure ? 401 : isConfigError ? 500 : 502 },
      );
    }

    if (!data || data.status !== 'success' || !data.data) {
      const backendMessage =
        data && typeof data.message === 'string' ? data.message : 'Login failed';
      return NextResponse.json(
        { ok: false, status: 'error', message: backendMessage },
        { status: 401 },
      );
    }

    // 🟢 Extract token from possible fields
    const root = data as unknown as Record<string, unknown>;
    const nested =
      root.data && typeof root.data === 'object'
        ? (root.data as Record<string, unknown>)
        : undefined;
    const candidates = [
      typeof root.access_token === 'string' ? (root.access_token as string) : undefined,
      typeof root.token === 'string' ? (root.token as string) : undefined,
      nested && typeof nested.access_token === 'string'
        ? (nested.access_token as string)
        : undefined,
      nested && typeof nested.token === 'string' ? (nested.token as string) : undefined,
    ].filter(Boolean) as string[];

    const token: string | undefined = candidates[0];
    if (!token) {
      return NextResponse.json(
        { ok: false, status: 'error', message: 'No access token in response' },
        { status: 500 },
      );
    }

  const user = data.data?.user;
  const roleName = user?.role?.name?.toLowerCase() as 'admin' | 'seller' | 'buyer' | undefined;
    // Optional role enforcement: if a role was requested, ensure it matches server-side
    if (
      role &&
      roleName &&
      role !== roleName &&
      !(role === 'buyer' && !['admin', 'seller'].includes(roleName))
    ) {
      return NextResponse.json(
        {
          ok: false,
          status: 'error',
          message: `Account role mismatch: expected ${role}, got ${roleName}`,
        },
        { status: 403 },
      );
    }

    // Redirect by role
    let redirectUrl = '/';
    if (roleName === 'admin') {
      redirectUrl = '/admins/dashboards/overviews';
    } else if (roleName === 'seller' || role === 'seller') {
      // Send sellers to the dashboard landing page
      redirectUrl = '/seller';
    } else {
      redirectUrl = '/';
    }

    // 🍪 Set cookies
    // Provide a minimal bootstrap user so the client can update UI immediately
    const bootstrapUser = (() => {
      if (!user) return undefined;
      const firstLast = [user?.['first_name' as keyof typeof user] as any, user?.['last_name' as keyof typeof user] as any]
        .filter(Boolean)
        .join(' ')
        .trim();
      const name = (user as any).full_name || (user as any).name || firstLast || undefined;
      const email = (user as any).email || undefined;
      const image = (user as any).image || (user as any).avatar_url || undefined;
      const role = roleName || 'buyer';
      const id = (user as any).id ?? (email || name || 0);
      return { id, name, email, role, image, avatar_url: image };
    })();

    const bootstrapProfile = bootstrapUser ? { user: bootstrapUser } : undefined;

    const res = NextResponse.json({
      verified: true,
      status: 'success',
      message: 'Login successful',
      redirect: redirectUrl, // send redirect info to frontend
      bootstrapUser,
      bootstrapProfile,
    });

    const isProd = process.env.NODE_ENV === 'production';
    const maxAge = remember ? 60 * 60 * 24 * 30 : 60 * 60 * 24; // 30 days when remember, else 1 day
    res.cookies.set('access_token', token, {
      httpOnly: true,
      secure: isProd,
      sameSite: 'lax',
      maxAge,
      path: '/',
    });
    res.cookies.set('logged_in', '1', {
      httpOnly: false,
      secure: isProd,
      sameSite: 'lax',
      maxAge,
      path: '/',
    });

    // Optional: cookie for user role
    res.cookies.set('user_role', roleName ?? 'user', {
      httpOnly: false,
      secure: isProd,
      sameSite: 'lax',
      maxAge,
      path: '/',
    });

    // Short-lived, non-HttpOnly bootstrap profile to hydrate server components immediately after login
    try {
      if (bootstrapProfile) {
        const payload = encodeURIComponent(JSON.stringify(bootstrapProfile));
        res.cookies.set('bootstrap_profile', payload, {
          httpOnly: false,
          secure: isProd,
          sameSite: 'lax',
          maxAge: 60 * 2, // 2 minutes is enough to traverse to account pages
          path: '/',
        });
      }
    } catch {}

    // Also set a non-HttpOnly session_user cookie (minimal fields) so SSR and header can hydrate instantly
    try {
      if (bootstrapUser) {
        const minimal = {
          id: bootstrapUser.id,
          name: bootstrapUser.name,
          email: bootstrapUser.email,
          role: bootstrapUser.role || 'buyer',
          image: bootstrapUser.image || bootstrapUser.avatar_url || undefined,
          avatar_url: bootstrapUser.avatar_url || bootstrapUser.image || undefined,
        };
        res.cookies.set('session_user', encodeURIComponent(JSON.stringify(minimal)), {
          httpOnly: false,
          secure: isProd,
          sameSite: 'lax',
          maxAge,
          path: '/',
        });
      }
    } catch {}

    return res;
  } catch (err) {
    console.error('login api error', err);
    return NextResponse.json(
      { ok: false, status: 'error', message: 'Internal error' },
      { status: 500 },
    );
  }
}
