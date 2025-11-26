import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

// Lightweight gate: only check cookie presence at the edge.
// Finer auth/role checks happen in app via /api/me and RoleGuard.
export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // Guard account/seller/admins areas
  // Allow unauthenticated access to login pages themselves
  if (
    pathname.startsWith('/seller/logins') ||
    pathname.startsWith('/admins/logins') ||
    pathname === '/logins'
  ) {
    return NextResponse.next();
  }

  if (
    pathname.startsWith('/account') ||
    pathname.startsWith('/seller') ||
    pathname.startsWith('/admins')
  ) {
    const token = req.cookies.get('access_token')?.value;
    const loggedIn = req.cookies.get('logged_in')?.value;
    if (!token && !loggedIn) {
      const url = req.nextUrl.clone();
      url.pathname = '/logins';
      return NextResponse.redirect(url);
    }
  }

  return NextResponse.next();
}

export const config = {
  // Only run on protected app areas; avoid static, api, login
  matcher: ['/account/:path*', '/seller/:path*', '/admins/:path*'],
};
