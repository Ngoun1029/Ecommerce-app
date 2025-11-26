import React from 'react';
import Box from '@mui/material/Box';
import { SignupForm } from '@/components/auth';
import { login, registerUser } from '@/services/auth';
import { redirect } from 'next/navigation';
import { cookies } from 'next/headers';

export const metadata = {
  title: 'Register - Ecommerce',
};

export default function SignupPage() {
  async function action(
    formData: FormData,
  ): Promise<{ ok: boolean; error?: string; fieldErrors?: Record<string, string> }> {
    'use server';
    try {
      const res = await registerUser(formData);
      // Determine success across variants
      const isRecord = (v: unknown): v is Record<string, unknown> =>
        typeof v === 'object' && v !== null;
      const rootObj: Record<string, unknown> = res as unknown as Record<string, unknown>;
      const ok =
        rootObj.status === 'success' || rootObj.verified === true || rootObj.data !== undefined;
      if (!ok) {
        // Try to parse validation errors
        const root = rootObj;
        const errs: Record<string, string> = {};
        const data = isRecord(root.data) ? (root.data as Record<string, unknown>) : undefined;
        const errorsField = isRecord(root.errors)
          ? (root.errors as Record<string, unknown>)
          : undefined;
        const dataErrorsField =
          data && isRecord(data.errors) ? (data.errors as Record<string, unknown>) : undefined;
        const errorField = isRecord(root.error)
          ? (root.error as Record<string, unknown>)
          : undefined;
        const dataErrorField =
          data && isRecord(data.error) ? (data.error as Record<string, unknown>) : undefined;
        const bag = errorsField || dataErrorsField || errorField || dataErrorField;
        if (bag && typeof bag === 'object') {
          for (const [k, v] of Object.entries(bag as Record<string, unknown>)) {
            if (Array.isArray(v) && v.length) errs[k] = String(v[0]);
            else if (typeof v === 'string') errs[k] = v as string;
          }
        }
        const message =
          typeof root.message === 'string' ? String(root.message) : 'Registration failed';
        return {
          ok: false,
          error: message,
          fieldErrors: Object.keys(errs).length ? errs : undefined,
        };
      }

      // Auto-login: try to get token from register response; else fallback to login
      const root = rootObj;
      const data = (isRecord(root.data) ? root.data : root) as Record<string, unknown>;
      const tokenCandidates = [root.access_token, root.token, data.access_token, data.token].filter(
        Boolean,
      ) as string[];
      let token = tokenCandidates[0];

      if (!token) {
        // fallback: login with email/password provided in form
        const email = String(formData.get('email') || '');
        const password = String(formData.get('password') || '');
        if (email && password) {
          const loginRes = await login(email, password);
          const lrObj: Record<string, unknown> = loginRes as unknown as Record<string, unknown>;
          const ldata = (isRecord(lrObj.data) ? lrObj.data : lrObj) as Record<string, unknown>;
          const can = [lrObj.access_token, lrObj.token, ldata.access_token, ldata.token].filter(
            Boolean,
          ) as string[];
          token = can[0];
        }
      }

      if (token) {
        // In Server Actions on Next 15, cookies() is async and supports mutation via .set
        // Type helpers may not narrow properly, so we cast to any to access .set safely.
        const c = await cookies();
        // Narrow minimal cookie setter API that Next provides in server actions
        try {
          const isProd = process.env.NODE_ENV === 'production';
          // Runtime guard: cookies() may expose a .set method in server action runtimes.
          type CookieSetter = {
            set: (name: string, value: string, opts?: Record<string, unknown>) => void;
          };
          const maybeSetter = c as unknown as Partial<CookieSetter> | undefined;
          if (maybeSetter && typeof maybeSetter.set === 'function') {
            maybeSetter.set('access_token', token, {
              httpOnly: true,
              secure: isProd,
              sameSite: 'lax',
              maxAge: 60 * 60 * 24,
              path: '/',
            });
            maybeSetter.set('logged_in', '1', {
              httpOnly: false,
              secure: isProd,
              sameSite: 'lax',
              maxAge: 60 * 60 * 24,
              path: '/',
            });
          }
        } catch {
          // Ignore if runtime doesn't expose .set in this environment
        }
      }

      // Redirect home (buyer default)
      redirect('/');
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      // Attempt to parse JSON error if available
      return { ok: false, error: msg };
    }
  }

  return (
    <>
      <Box sx={{ py: { xs: 4, md: 8 }, px: 2, display: 'grid', placeItems: 'center' }}>
        <SignupForm action={action} />
      </Box>
    </>
  );
}
