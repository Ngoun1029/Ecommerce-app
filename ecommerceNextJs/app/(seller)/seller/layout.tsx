import React from 'react';
import Box from '@mui/material/Box';
import { getMe } from '@/services/auth';
import { redirect } from 'next/navigation';
import { AppContainer } from '@/components/common';
import SellerResponsiveShell from '@/components/seller/SellerResponsiveShellClient';

export default async function SellerLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  // include downstream dynamic params so we can detect /seller/[id]
  // Next.js passes params as a Promise in certain validator typings, accept either shape
  params?: { id?: string } | Promise<{ id?: string }>;
}) {
  // If the route is /seller/[id] (public seller store page), skip the seller dashboard chrome
  // and auth guard so visitors can view a seller profile without logging in.
  // Resolve params if they are a Promise (App Router may pass Promise-wrapped params)
  const resolvedParams = (params && typeof (params as any).then === 'function') ? await (params as Promise<{ id?: string }>) : params;
  const rp = resolvedParams as { id?: string } | undefined;
  if (rp && typeof rp.id !== 'undefined') {
    return <>{children}</>;
  }

  // Server-side guard for seller dashboard
  const user = await getMe().catch(() => null);
  const roleName = (() => {
    const r = (user as any)?.role;
    if (typeof r === 'string') return r.toLowerCase();
    if (r && typeof r === 'object' && typeof r.name === 'string') return String(r.name).toLowerCase();
    return undefined;
  })();
  if (!user) redirect('/logins');
  if (roleName !== 'seller') redirect('/');

  return (
    <AppContainer>
      <SellerResponsiveShell>{children}</SellerResponsiveShell>
    </AppContainer>
  );
}
