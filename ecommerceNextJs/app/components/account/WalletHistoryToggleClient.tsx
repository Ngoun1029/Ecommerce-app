'use client';
import React, { useState } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Collapse from '@mui/material/Collapse';
import TopUpHistoryClient from './TopUpHistoryTableClient';

// Lightweight toggle wrapper so the wallet page stays clean.
export default function WalletHistoryToggleClient() {
  const [open, setOpen] = useState(false);
  return (
    <Box sx={{ width: '100%' }}>
      <Button
        size="small"
        variant={open ? 'outlined' : 'text'}
        onClick={() => setOpen((o) => !o)}
        sx={{ mt: 1, alignSelf: 'flex-end' }}
      >
        {open ? 'Hide history' : 'View top-up history'}
      </Button>
      <Collapse in={open} unmountOnExit>
        <Box sx={{ mt: 1 }}>
          <TopUpHistoryClient />
        </Box>
      </Collapse>
    </Box>
  );
}
