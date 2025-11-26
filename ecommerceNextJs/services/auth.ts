'use server';

import { apiRequest } from '@/lib/request';
import { getAuthHeaders } from './_auth';
import type { User } from '@/types/User';

export type LoginResponse = {
  verified: boolean;
  status: 'success' | 'error' | string;
  message: string;
  data: {
    user: {
      id: number;
      full_name: string;
      email: string;
      role_id: number;
      role: {
        id: number;
        name: string;
        description: string;
        created_at: string;
        updated_at: string;
      };
      image: string;
      phone: string;
    };
    access_token: string;
    token_type: string;
    expires_in: number;
    buyer?: {
      id: number;
      user_id: number;
      loyalty_points: number;
      created_at: string;
      updated_at: string;
    };
  };
};

export async function login(email: string, password: string): Promise<LoginResponse> {
  const preferred = process.env.AUTH_LOGIN_PATH; // allow explicit override e.g. '/api/auth/login'
  const candidates = [preferred, '/auth/login', '/api/auth/login'].filter(Boolean) as string[];
  let lastErr: unknown = null;
  for (const path of candidates) {
    try {
      return await apiRequest<LoginResponse>(path, {
        method: 'POST',
        body: { email, password },
        headers: { Accept: 'application/json, application/vnd.api+json' },
        timeoutMs: 20000, // allow slower cold boots / remote API latency
      });
    } catch (err) {
      lastErr = err;
      const msg = err instanceof Error ? err.message : String(err);
      // If aborted or 404, try next; for other 4xx except 404 we break early
      if (/401/.test(msg)) break; // auth failure, no need to retry alt path
      if (/403/.test(msg)) break; // forbidden
      if (/422/.test(msg)) break; // validation -> wrong creds format
      // else continue to next path
    }
  }
  throw lastErr ?? new Error('Login failed (all candidate endpoints attempted)');
}
export type RegisterResponse = {
  verified?: boolean;
  status?: 'success' | 'error' | string;
  message?: string;
  data?: unknown;
};

// Register a new user with optional profile image (multipart/form-data)
export async function registerUser(formData: FormData): Promise<RegisterResponse> {
  return await apiRequest<RegisterResponse>('/auth/register', {
    method: 'POST',
    body: formData,
    headers: { Accept: 'application/json, application/vnd.api+json' },
  });
}

export type MeResponse = unknown;

export async function getMe(): Promise<User | null> {
  try {
    const headers = await getAuthHeaders({ Accept: 'application/json, application/vnd.api+json' });
    const res = await apiRequest<unknown>('/auth/me', {
      method: 'GET',
      headers,
      timeoutMs: 5000,
      suppressError: true,
      fallback: null,
    });
    const normalizeUser = (input: unknown): User | null => {
      if (!input || typeof input !== 'object') return null;
      const o = input as Record<string, unknown>;
      const rootCandidate = (() => {
        if ('user' in o && typeof (o as any).user === 'object') return (o as any).user as Record<string, unknown>;
        if ('data' in o && typeof (o as any).data === 'object') {
          const d = (o as any).data as Record<string, unknown>;
          if ('user' in d && typeof d.user === 'object') return d.user as Record<string, unknown>;
          return d;
        }
        return o;
      })();
      const u = rootCandidate as Record<string, unknown>;
      const id = (u['id'] ?? u['user_id'] ?? u['uid'] ?? u['_id']) as number | string | undefined;
      const firstLast = [u['first_name'], u['last_name']].filter(Boolean).join(' ').trim();
      const name =
        (u['name'] as string) ||
        (u['full_name'] as string) ||
        (u['username'] as string) ||
        (u['user_name'] as string) ||
        firstLast ||
        undefined;
      const email = (u['email'] as string) || (u['email_address'] as string) || (u['mail'] as string) || undefined;
      const roleRaw = ((): string | undefined => {
        const r = u['role'] as unknown;
        if (typeof r === 'string') return r.toLowerCase();
        if (r && typeof r === 'object' && typeof (r as any).name === 'string') return String((r as any).name).toLowerCase();
        if (typeof u['role_name'] === 'string') return String(u['role_name']).toLowerCase();
        return undefined;
      })();
      const img = (u['image'] as string) || (u['avatar_url'] as string) || (u['photo'] as string) || undefined;
      const phone = (u['phone'] as string) || (u['mobile'] as string) || undefined;
      const dob = (u['dob'] as string) || (u['birth_date'] as string) || (u['date_of_birth'] as string) || undefined;
      const genderRaw = (u['gender'] as string) || undefined;
      const g = typeof genderRaw === 'string' ? genderRaw.toLowerCase() : undefined;
      const gender = g === 'male' || g === 'm' ? 'male' : g === 'female' || g === 'f' ? 'female' : g;
      const out: User = {
        id: (id as any) ?? 0,
        name,
        email,
        role: roleRaw as any,
        avatar_url: img,
        image: img,
        phone,
        dob,
        // balance will be resolved below
      } as User;
      // Derive balance from nested buyer/seller objects if present
      const dataObj = 'data' in o && typeof (o as any).data === 'object' ? ((o as any).data as Record<string, unknown>) : o;
      const buyerObj = dataObj && typeof (dataObj as any).buyer === 'object' ? ((dataObj as any).buyer as Record<string, unknown>) : undefined;
      const sellerObj = dataObj && typeof (dataObj as any).seller === 'object' ? ((dataObj as any).seller as Record<string, unknown>) : undefined;
      const numeric = (v: unknown): number | undefined => {
        if (typeof v === 'number') return v;
        if (typeof v === 'string' && v.trim().length) {
          const n = Number(v);
          if (!Number.isNaN(n)) return n;
        }
        return undefined;
      };
      const resolvedBalance = [
        numeric((u as any).balance),
        numeric(buyerObj?.balance),
        numeric(sellerObj?.balance),
        numeric((dataObj as any).balance),
      ].find(v => v !== undefined);
      if (resolvedBalance !== undefined) (out as any).balance = resolvedBalance;
      if (gender) (out as any).gender = gender as any;
      if (!out.id && (email || name)) (out as any).id = email || name || 0;
      if (!out.name && email) out.name = email.split('@')[0];
      if (!out.avatar_url && img) out.avatar_url = img;
      return out;
    };

    const user = normalizeUser(res);
    return user && (user.id || user.email || user.name) ? user : null;
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    if (!/401|Unauthenticated/i.test(msg)) {
      console.error('getMe error', err);
    }
    return null;
  }
}

// Strongly-typed shape for the raw /auth/me API, as seen in Postman
export type MeApiRole = {
  id: number;
  name: string;
  description: string;
  created_at: string;
  updated_at: string;
};

export type MeApiUser = {
  id: number;
  full_name?: string;
  name?: string;
  gender?: string;
  email: string;
  role_id?: number;
  role?: MeApiRole | string;
  image?: string;
  phone?: string;
};

export type MeApiSeller = {
  id: number;
  user_id: number;
  rating: number;
  status: number;
  balance: number;
  created_at: string;
  updated_at: string;
};

export type MeApiResponse = {
  verified?: boolean;
  status?: 'success' | 'error' | string;
  message?: string;
  data?: {
    user?: MeApiUser;
    seller?: MeApiSeller;
    buyer?: Record<string, unknown>;
  };
};

// Returns the full API response (verified/status/data with user & seller)
export async function getMeRaw(): Promise<MeApiResponse | null> {
  try {
    const headers = await getAuthHeaders({ Accept: 'application/json, application/vnd.api+json' });
    const res = await apiRequest<unknown>('/auth/me', {
      method: 'GET',
      headers,
      timeoutMs: 10000,
      suppressError: true,
      fallback: null,
    });
    if (!res || typeof res !== 'object') return null;
    return res as MeApiResponse;
  } catch {
    return null;
  }
}
