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
import { approval } from '@/services/admins/RequestAsSellers';

type SellerApprovalDialogProps = {
  open: boolean;
  id: number | null;
  onClose: () => void;
  onSuccess?: () => void;
};

export default function RequestAsSellerApprovalDialog({
  open,
  id,
  onClose,
  onSuccess,
}: SellerApprovalDialogProps) {
  const [loading, setLoading] = useState(false);

  const handleApproval = async () => {
    if (!id) return;
    setLoading(true);
    try {
      await approval(id);
      onSuccess?.();
      onClose();
    } catch (error) {
      console.error('Approval failed', error);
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
        Approve Seller Request
      </DialogTitle>

      <Divider sx={{ mb: 2 }} />

      <DialogContent>
        <Typography textAlign="center">
          Are you sure you want to{' '}
          <Typography component="span" fontWeight={700} color="success.main">
            approve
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
          onClick={handleApproval}
          variant="contained"
          disabled={loading}
          sx={{
            background: 'linear-gradient(135deg, #16a34a, #4ade80)',
            color: 'white',
            fontWeight: 600,
            textTransform: 'none',
            borderRadius: '10px',
            px: 4,
            '&:hover': {
              background: 'linear-gradient(135deg, #15803d, #22c55e)',
            },
          }}
          startIcon={loading && <CircularProgress size={18} color="inherit" />}
        >
          {loading ? 'Approving...' : 'Approve'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
