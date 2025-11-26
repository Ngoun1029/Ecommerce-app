'use client';
import React, { useState } from 'react';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import TopUpDialog from './TopUpDialog';

export default function TopUpControlsClient({ initialProfile }: { initialProfile?: any }) {
  const [open, setOpen] = useState(false);
  const [profile, setProfile] = useState<any>(initialProfile);
  const [showHistory, setShowHistory] = useState(false);

  return (
    <div>
      <Stack direction="row" spacing={1} sx={{ mb: 1 }}>
        <Button variant="outlined" size="small" onClick={() => setOpen(true)}>
          Top up wallet
        </Button>
        <Button variant="contained" size="small" onClick={() => (window.location.href = '/account/payment-methods')}>
          Manage payment methods
        </Button>
      </Stack>
      
      <TopUpDialog open={open} onClose={() => setOpen(false)} onSuccess={(p) => { if (p) setProfile(p); }} />
      
    </div>
  );
}
