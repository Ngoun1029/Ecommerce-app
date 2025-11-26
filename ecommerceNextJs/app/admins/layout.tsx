

import { ReactNode } from 'react';
import { redirect } from 'next/navigation';

export default function AdminLayout({ children }: { children: ReactNode }) {
  const isLoggedIn = typeof window !== 'undefined' && localStorage.getItem('adminToken');

  // Protect all admin routes except /admin/login
  if (
    !isLoggedIn &&
    typeof window !== 'undefined' &&
    window.location.pathname !== '/admins/logins'
  ) {
    redirect('/admins/logins');
  }

  return <>{children}</>;
}
