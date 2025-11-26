// Client-side auth helpers that talk to our internal Next.js API routes
// These are safe to call from React Client Components

export type LoginPayload = {
  email: string;
  password: string;
  role?: 'admin' | 'seller' | 'buyer';
  remember?: boolean;
};

export async function login(payload: LoginPayload, signal?: AbortSignal) {
  const res = await fetch('/api/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify(payload),
    credentials: 'same-origin',
    signal,
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    const message = (json && (json.message || json.error)) || 'Login failed';
    throw new Error(String(message));
  }
  return json as {
    verified?: boolean;
    status?: string;
    message?: string;
    redirect?: string;
    bootstrapUser?: unknown;
    bootstrapProfile?: unknown;
  };
}

export async function logout(signal?: AbortSignal) {
  const res = await fetch('/api/logout', {
    method: 'POST',
    credentials: 'same-origin',
    headers: { Accept: 'application/json' },
    signal,
  });
  // We don't care much about the payload; clear on success or best-effort
  try {
    return await res.json();
  } catch {
    return { ok: res.ok } as unknown;
  }
}

// Attempt to refresh an auth session (backend may rotate tokens / re-issue cookies)
// Returns the parsed JSON response when available; caller should check for success.
export async function refreshAuth(signal?: AbortSignal) {
  const res = await fetch('/api/auth/refresh', {
    method: 'POST',
    credentials: 'same-origin',
    headers: { Accept: 'application/json' },
    signal,
  });
  try {
    return await res.json();
  } catch {
    return { ok: res.ok } as unknown;
  }
}
