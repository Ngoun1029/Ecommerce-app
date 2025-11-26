'use client';
import React from 'react';
import Snackbar from '@mui/material/Snackbar';
import Alert from '@mui/material/Alert';
import { useSearchParams, useRouter } from 'next/navigation';

export default function PageToast() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const toast = searchParams.get('toast');
  const [open, setOpen] = React.useState(!!toast);

  React.useEffect(() => {
    setOpen(!!toast);
  }, [toast]);

  const onClose = (_?: React.SyntheticEvent | Event, reason?: string) => {
    if (reason === 'clickaway') return;
    setOpen(false);
    const sp = new URLSearchParams(Array.from(searchParams.entries()));
    sp.delete('toast');
    router.replace(`?${sp.toString()}`);
  };

  if (!toast) return null;
  let severity: 'success' | 'info' | 'warning' | 'error' = 'info';
  let message = toast;
  if (toast === 'deleted') {
    severity = 'success';
    message = 'Address deleted.';
  }
  if (toast === 'saved') {
    severity = 'success';
    message = 'Address saved.';
  }
  if (toast === 'error') {
    severity = 'error';
    message = 'Something went wrong.';
  }

  return (
    <Snackbar
      open={open}
      autoHideDuration={3000}
      onClose={onClose}
      anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
    >
      <Alert onClose={onClose} severity={severity} variant="filled" sx={{ width: '100%' }}>
        {message}
      </Alert>
    </Snackbar>
  );
}
