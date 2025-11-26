'use client';

import { useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Typography,
  Button,
  CircularProgress,
  Divider,
  Box,
} from '@mui/material';
import { reject } from '@/services/admins/RequestAsSellers';

type SellerRejectDialogProps = {
  open: boolean;
  id: number | null;
  onClose: () => void;
  onSuccess?: () => void;
};

export default function RequestAsSellerRejectDialog({
  open,
  id,
  onClose,
  onSuccess,
}: SellerRejectDialogProps) {
  const [loading, setLoading] = useState(false);

  const handleReject = async () => {
    if (!id) return;
    setLoading(true);
    try {
      await reject(id);
      onSuccess?.();
      onClose();
    } catch (error) {
      console.error('Reject failed', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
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
        Reject Seller Request
      </DialogTitle>

      <Divider sx={{ mb: 2 }} />

      <DialogContent>
        <Typography textAlign="center">
          Are you sure you want to{' '}
          <Typography component="span" fontWeight={700} color="error.main">
            reject
          </Typography>{' '}
          this seller?
        </Typography>
      </DialogContent>

      <DialogActions sx={{ justifyContent: 'center', pb: 2 }}>
        <Button
          variant="outlined"
          onClick={onClose}
          disabled={loading}
          sx={{
            borderRadius: '10px',
            textTransform: 'none',
            px: 4,
          }}
        >
          Cancel
        </Button>
        <Button
          onClick={handleReject}
          variant="contained"
          disabled={loading}
          sx={{
            background: 'linear-gradient(135deg, #dc2626, #f87171)',
            color: 'white',
            fontWeight: 600,
            textTransform: 'none',
            borderRadius: '10px',
            px: 4,
            '&:hover': {
              background: 'linear-gradient(135deg, #b91c1c, #ef4444)',
            },
          }}
          startIcon={loading && <CircularProgress size={18} color="inherit" />}
        >
          {loading ? 'Rejecting...' : 'Reject'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
