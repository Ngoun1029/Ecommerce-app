'use client';

import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Typography,
  Divider,
  Snackbar,
  Alert,
  CircularProgress,
} from '@mui/material';
import { useState } from 'react';
import { deleteBanners } from '@/services/admins/Banners';
import { Banner } from '@/types/admins/Banners';

type BannerDeleteDialogProps = {
  open: boolean;
  onClose: () => void;
  banner?: Banner | null;
  onSuccess?: () => void;
};

export default function BannerDeleteDialog({
  open,
  onClose,
  banner,
  onSuccess,
}: BannerDeleteDialogProps) {
  const [loading, setLoading] = useState(false);
  const [snackbar, setSnackbar] = useState<{
    open: boolean;
    message: string;
    severity: 'success' | 'error';
  }>({
    open: false,
    message: '',
    severity: 'success',
  });

  const handleDelete = async () => {
    if (!banner) return;

    try {
      setLoading(true);
      await deleteBanners(banner.id);
      setSnackbar({ open: true, message: 'Banner deleted successfully!', severity: 'success' });
      if (onSuccess) onSuccess();
      setTimeout(() => {
        setLoading(false);
        onClose();
      }, 1000);
    } catch (error: any) {
      setSnackbar({
        open: true,
        message: error.message || 'Failed to delete banner.',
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
        maxWidth="xs"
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
          Delete Banner
        </DialogTitle>

        <Divider sx={{ mb: 2 }} />

        <DialogContent>
          <Typography textAlign="center" color="text.secondary">
            Are you sure you want to delete <strong>{banner?.product_name || 'this banner'}</strong>
            ?
          </Typography>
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
            onClick={handleDelete}
            disabled={loading}
            sx={{
              background: 'linear-gradient(135deg, #ef4444, #f87171)',
              color: 'white',
              fontWeight: 600,
              textTransform: 'none',
              borderRadius: '10px',
              px: 4,
              '&:hover': {
                background: 'linear-gradient(135deg, #dc2626, #f87171)',
              },
            }}
          >
            {loading ? <CircularProgress size={22} color="inherit" /> : 'Delete'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Snackbar */}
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
