import React from 'react';
import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import { AccountSidebar } from '@/components/account';
import { Header as RootHeader, Footer, AppContainer } from '@/components/common';
import { cookies } from 'next/headers';
import { getMe } from '@/services/auth';
import { redirect } from 'next/navigation';

export default async function AccountLayout({ children }: { children: React.ReactNode }) {
  // Server-side: try to read a short-lived bootstrap profile set after login; fallback to backend getMe
  const store = await cookies();
  const rawCookie = store.get('bootstrap_profile');
  const raw = rawCookie?.value;
  let bootstrapUser: any = null;
  try {
    if (raw) {
      const parsed = JSON.parse(decodeURIComponent(raw));
      bootstrapUser = parsed?.user ?? null;
    }
  } catch {}
  // Clear the bootstrap cookie after first server read to reduce cookie noise
  if (rawCookie) {
    try {
      store.delete('bootstrap_profile');
    } catch {}
  }
  if (!bootstrapUser) {
    bootstrapUser = await getMe().catch(() => null);
  }
  // Server-side guard: if unauthenticated, or an explicit seller/admin, redirect
  const roleName = (() => {
    const r = (bootstrapUser as any)?.role;
    if (typeof r === 'string') return r.toLowerCase();
    if (r && typeof r === 'object' && typeof r.name === 'string')
      return String(r.name).toLowerCase();
    return undefined;
  })();
  if (!bootstrapUser) {
    redirect('/logins');
  }
  if (roleName === 'seller' || roleName === 'admin') {
    redirect('/');
  }

  // Pass the authenticated user down to the client header to avoid guest flash during hydration

  return (
    <>
      <RootHeader />
      <AppContainer>
        <Box sx={{ px: { xs: 0, sm: 2, md: 4, lg: 10 }, py: 2}}>
          <Box
            sx={{
              display: { xs: 'block', md: 'grid' },
              gridTemplateColumns: { xs: '1fr', md: '260px 1fr' },
              gap: { xs: 2, md: 3 },
              alignItems: 'start',
              minHeight: '60vh',
            }}
          >
            <Box>
              <AccountSidebar />
            </Box>
            <Box>{children}</Box>
          </Box>
        </Box>
      </AppContainer>
      <Footer />
    </>
  );
}
