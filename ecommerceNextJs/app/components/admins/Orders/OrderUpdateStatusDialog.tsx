'use client';

import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  MenuItem,
  Stack,
  Box,
  Typography,
  Divider,
  Snackbar,
  Alert,
  CircularProgress,
} from '@mui/material';
import { useState } from 'react';
import { updateOrder } from '@/services/admins/Orders';

type OrderUpdateStatusDialogProps = {
  open: boolean;
  onClose: () => void;
  orderId: number | null;
  currentStatus?: string;
  onSuccess?: () => void;
};

export default function OrderUpdateStatusDialog({
  open,
  onClose,
  orderId,
  currentStatus = 'pending',
  onSuccess,
}: OrderUpdateStatusDialogProps) {
  const [status, setStatus] = useState<string>(currentStatus);
  const [loading, setLoading] = useState(false);
  const [snackbar, setSnackbar] = useState<{
    open: boolean;
    message: string;
    severity: 'success' | 'error';
  }>({ open: false, message: '', severity: 'success' });

  const statuses = ['pending', 'processing', 'shipped', 'delivered', 'canceled'];

  const handleSubmit = async () => {
    if (!orderId) return;

    if (!status) {
      setSnackbar({ open: true, message: 'Please select a status.', severity: 'error' });
      return;
    }

    try {
      setLoading(true);
      await updateOrder(orderId, status);
      setSnackbar({
        open: true,
        message: 'Order status updated successfully!',
        severity: 'success',
      });
      if (onSuccess) onSuccess();
      setTimeout(() => {
        setLoading(false);
        onClose();
      }, 1000);
    } catch (error: any) {
      setSnackbar({
        open: true,
        message: error.message || 'Failed to update order.',
        severity: 'error',
      });
      setLoading(false);
    }
  };

  return (
    <>
      <Dialog
        open={open}
        onClose={onClose}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: '20px',
            p: 2,
            backdropFilter: 'blur(12px)',
            background: 'rgba(255,255,255,0.9)',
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
          Update Order Status
        </DialogTitle>

        <Divider sx={{ mb: 2 }} />

        <DialogContent>
          <Stack spacing={3}>
            <Box
              sx={{
                p: 2,
                borderRadius: 2,
                backgroundColor: 'rgba(241,245,249,0.7)',
                boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
              }}
            >
              <TextField
                label="Select Status"
                select
                fullWidth
                value={status}
                onChange={(e) => setStatus(e.target.value)}
              >
                {statuses.map((s) => (
                  <MenuItem key={s} value={s}>
                    {s.charAt(0).toUpperCase() + s.slice(1)}
                  </MenuItem>
                ))}
              </TextField>
            </Box>
          </Stack>
        </DialogContent>

        <DialogActions sx={{ justifyContent: 'center', pb: 2 }}>
          <Button
            onClick={onClose}
            sx={{
              color: '#475569',
              fontWeight: 600,
              textTransform: 'none',
              borderRadius: '10px',
            }}
            disabled={loading}
          >
            Cancel
          </Button>
          <Button
            variant="contained"
            onClick={handleSubmit}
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
            {loading ? <CircularProgress size={22} color="inherit" /> : 'Update'}
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar
        open={snackbar.open}
        autoHideDuration={3000}
        onClose={() => setSnackbar((s) => ({ ...s, open: false }))}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert
          onClose={() => setSnackbar((s) => ({ ...s, open: false }))}
          severity={snackbar.severity}
          variant="filled"
          sx={{ width: '100%' }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </>
  );
}
