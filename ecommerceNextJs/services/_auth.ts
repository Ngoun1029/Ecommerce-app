'use server';

import { cookies } from 'next/headers';

export async function getAuthHeaders(base?: Record<string, string>) {
  const store = await cookies();
  const raw = store.get('access_token')?.value?.trim();
  const hasBearer = raw ? /^bearer\s+/i.test(raw) : false;
  const authHeader = raw ? (hasBearer ? raw : `Bearer ${raw}`) : undefined;
  const headers: Record<string, string> = {
    ...(base || {}),
    ...(authHeader ? { Authorization: authHeader } : {}),
  };
  // Ensure Accept header exists
  if (!Object.keys(headers).some((k) => k.toLowerCase() === 'accept')) {
    headers.Accept = 'application/json, application/vnd.api+json';
  }
  return headers;
}
