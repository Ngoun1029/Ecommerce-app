'use client';
import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import CircularProgress from '@mui/material/CircularProgress';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { useMe } from '@/app/hooks/useMe';

export default function AdminGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { user, loading } = useMe();

  useEffect(() => {
    if (!loading) {
      if (!user) router.replace('/admins/logins');
      else if (user.role && user.role !== 'admin') router.replace('/');
    }
  }, [loading, user, router]);

  if (loading || (!user && typeof window !== 'undefined')) {
    return (
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: 200,
          gap: 1,
        }}
      >
        <CircularProgress size={20} />
        <Typography variant="body2" color="text.secondary">
          Checking your account…
        </Typography>
      </Box>
    );
  }

  if (!user || (user.role && user.role !== 'admin')) return null;

  return <>{children}</>;
}
