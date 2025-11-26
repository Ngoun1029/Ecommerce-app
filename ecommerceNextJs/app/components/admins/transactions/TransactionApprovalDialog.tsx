'use client';

import React, { useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Typography,
  Button,
  Box,
  Divider,
  CircularProgress,
} from '@mui/material';
import { transaction } from '@/services/admins/Transactions'; // update import path

type TransactionDialogProps = {
  open: boolean;
  onClose: () => void;
  id: number | null;
  onSuccess?: () => void; // optional callback after transaction success
};

export default function TransactionDialog({
  open,
  onClose,
  id,
  onSuccess,
}: TransactionDialogProps) {
  const [loading, setLoading] = useState(false);

  const handleConfirm = async () => {
    if (!id) return;
    try {
      setLoading(true);
      await transaction(id);

      if (onSuccess) onSuccess(); // refresh table if needed
      onClose();
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog
      open={open}
      onClose={loading ? undefined : onClose}
      maxWidth="xs"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: '20px',
          p: 2,
          backdropFilter: 'blur(12px)',
          background: 'rgba(255,255,255,0.95)',
        },
      }}
    >
      <DialogTitle
        sx={{
          fontWeight: 700,
          textAlign: 'center',
          color: '#1e293b',
        }}
      >
        Confirm Transaction
      </DialogTitle>

      <Divider sx={{ mb: 2 }} />

      <DialogContent>
        <Box textAlign="center" px={3}>
          <Typography variant="body1" color="text.secondary">
            Are you sure you want to process transaction for:
          </Typography>

          <Typography
            variant="h6"
            sx={{ mt: 1, fontWeight: 700, color: '#1e293b' }}
          >
            ID: {id}
          </Typography>

          <Typography
            variant="body2"
            sx={{ mt: 1, color: '#475569' }}
          >
            This action cannot be undone.
          </Typography>
        </Box>
      </DialogContent>

      <DialogActions
        sx={{ display: 'flex', justifyContent: 'center', pb: 2, gap: 2 }}
      >
        <Button
          variant="contained"
          onClick={onClose}
          disabled={loading}
          sx={{
            background: '#e2e8f0',
            color: '#1e293b',
            fontWeight: 600,
            textTransform: 'none',
            borderRadius: '10px',
            px: 3,
            '&:hover': {
              background: '#cbd5e1',
            },
          }}
        >
          Cancel
        </Button>

        <Button
          variant="contained"
          onClick={handleConfirm}
          disabled={loading}
          sx={{
            background: 'linear-gradient(135deg, #2563eb, #60a5fa)',
            color: 'white',
            fontWeight: 600,
            textTransform: 'none',
            borderRadius: '10px',
            px: 4,
            '&:hover': {
              background: 'linear-gradient(135deg, #1d4ed8, #3b82f6)',
            },
          }}
        >
          {loading ? <CircularProgress size={22} sx={{ color: 'white' }} /> : 'Confirm'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
