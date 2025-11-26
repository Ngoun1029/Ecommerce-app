// components/admins/products/ProductBadgeEditDialog.tsx
'use client';

import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  MenuItem,
  Divider,
  Snackbar,
  Alert,
  CircularProgress,
  Typography,
  Stack,
  Box,
} from '@mui/material';
import { useState, useEffect } from 'react';
import { editProductBadge } from '@/services/admins/Products';
import type { BadgeType } from '@/types/admins/Products';

type ProductBadgeEditDialogProps = {
  open: boolean;
  onClose: () => void;
  productId: number;
  currentBadge?: BadgeType;
  onInstantUpdate?: (newBadge: BadgeType, id: number) => void; // ⭐ NEW
};

export default function ProductBadgeEditDialog({
  open,
  onClose,
  productId,
  currentBadge,
  onInstantUpdate,
}: ProductBadgeEditDialogProps) {
  const [badge, setBadge] = useState<BadgeType>('none');
  const [loading, setLoading] = useState(false);
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'success' as 'success' | 'error',
  });

  useEffect(() => {
    if (open) {
      setBadge(currentBadge || 'none');
      setSnackbar({ open: false, message: '', severity: 'success' });
    }
  }, [open, currentBadge]);

  const handleSubmit = async () => {
    if (!badge) return;

    // ⭐ 1. Update UI instantly
    onInstantUpdate?.(badge, productId);

    try {
      setLoading(true);

      // ⭐ 2. API call in background
      await editProductBadge(productId, badge);

      setSnackbar({
        open: true,
        message: 'Product badge updated successfully!',
        severity: 'success',
      });

      setTimeout(() => {
        setLoading(false);
        onClose();
      }, 800);
    } catch (error: any) {
      console.error(error);

      setSnackbar({
        open: true,
        message: error?.message || 'Failed to update badge.',
        severity: 'error',
      });

      setLoading(false);
    }
  };

  return (
    <>
      <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth
        PaperProps={{
          sx: {
            borderRadius: '20px',
            p: 2,
            backdropFilter: 'blur(12px)',
            background: 'rgba(255,255,255,0.9)',
          },
        }}
      >
        <DialogTitle sx={{ fontWeight: 700, textAlign: 'center', color: '#1e293b' }}>
          Edit Product Badge
        </DialogTitle>

        <Divider sx={{ mb: 2 }} />

        <DialogContent>
          <Stack spacing={3} mt={1}>
            <Box>
              <Typography variant="subtitle2" sx={{ mb: 1, color: '#475569' }}>
                Select Badge
              </Typography>

              <TextField
                select
                fullWidth
                value={badge}
                onChange={(e) => setBadge(e.target.value as BadgeType)}
                disabled={loading}
              >
                <MenuItem value="none">None</MenuItem>
                <MenuItem value="top_sale">Top Sale</MenuItem>
                <MenuItem value="best_selling">Best Selling</MenuItem>
                <MenuItem value="new_arrival">New Arrival</MenuItem>
              </TextField>
            </Box>
          </Stack>
        </DialogContent>

        <DialogActions sx={{ justifyContent: 'center', pb: 2 }}>
          <Button
            onClick={onClose}
            disabled={loading}
            sx={{
              color: '#475569',
              fontWeight: 600,
              textTransform: 'none',
              borderRadius: '10px',
            }}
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
            {loading ? (
              <>
                <CircularProgress size={18} sx={{ color: 'white', mr: 1 }} />
                Saving...
              </>
            ) : (
              'Save Changes'
            )}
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
