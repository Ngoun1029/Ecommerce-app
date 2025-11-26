import { NextResponse } from 'next/server';

export async function POST() {
  const res = NextResponse.json({ ok: true });
  const isProd = process.env.NODE_ENV === 'production';
  // Clear cookies by setting Max-Age=0
  res.cookies.set('access_token', '', {
    httpOnly: true,
    secure: isProd,
    sameSite: 'lax',
    maxAge: 0,
    path: '/',
  });
  res.cookies.set('logged_in', '', {
    httpOnly: false,
    secure: isProd,
    sameSite: 'lax',
    maxAge: 0,
    path: '/',
  });
  res.cookies.set('user_role', '', {
    httpOnly: false,
    secure: isProd,
    sameSite: 'lax',
    maxAge: 0,
    path: '/',
  });
  res.cookies.set('bootstrap_profile', '', {
    httpOnly: false,
    secure: isProd,
    sameSite: 'lax',
    maxAge: 0,
    path: '/',
  });
  res.cookies.set('session_user', '', {
    httpOnly: false,
    secure: isProd,
    sameSite: 'lax',
    maxAge: 0,
    path: '/',
  });
  return res;
}
