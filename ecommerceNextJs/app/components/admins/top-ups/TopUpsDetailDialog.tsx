'use client';

import React, { useEffect, useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Typography,
  Button,
  Box,
  Divider,
  Stack,
  Avatar,
  CircularProgress,
  Snackbar,
  Alert,
} from '@mui/material';
import { TopUps } from '@/types/admins/TopUps';
import { getTopUpsDetail } from '@/services/admins/TopUps';

type TopUpDetailDialogProps = {
  open: boolean;
  onClose: () => void;
  topUpId: number | null;
};

export default function TopUpDetailDialog({ open, onClose, topUpId }: TopUpDetailDialogProps) {
  const [topUp, setTopUp] = useState<TopUps | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Fetch detail when dialog opens
  useEffect(() => {
    if (!open || !topUpId) return;

    const fetchDetail = async () => {
      setLoading(true);
      setError(null);
      setTopUp(null);
      try {
        const res = await getTopUpsDetail(topUpId);
        if (res.status === 'success' && res.data) {
          setTopUp(res.data);
        } else {
          setError('Failed to load top-up details.');
        }
      } catch (err) {
        console.error(err);
        setError('Something went wrong while fetching data.');
      } finally {
        setLoading(false);
      }
    };

    fetchDetail();
  }, [open, topUpId]);

  const renderField = (label: string, value?: React.ReactNode, color?: string) => (
    <Box>
      <Typography variant="subtitle2" color="text.secondary">
        {label}
      </Typography>
      <Typography
        variant="body1"
        sx={{ color: color || 'text.primary', fontWeight: 500 }}
      >
        {value || '--'}
      </Typography>
    </Box>
  );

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
          Top-Up Details
        </DialogTitle>

        <Divider sx={{ mb: 2 }} />

        <DialogContent>
          {loading ? (
            <Box display="flex" justifyContent="center" alignItems="center" minHeight={250}>
              <CircularProgress />
            </Box>
          ) : topUp ? (
            <Stack spacing={3}>
              {/* User Info */}
              <Box display="flex" alignItems="center" gap={2}>
                <Avatar
                  src={topUp.user?.image}
                  alt={topUp.user?.full_name}
                  sx={{ width: 80, height: 80 }}
                />
                <Box>
                  <Typography variant="body1" fontWeight={600}>
                    {topUp.user?.full_name}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {topUp.user?.email}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {topUp.user?.phone}
                  </Typography>
                </Box>
              </Box>

              <Divider />

              {/* Transaction Info */}
              <Stack spacing={1.5}>
                {renderField('Transaction ID', topUp.transaction_id)}
                {renderField('Payment Method', topUp.payment_method)}
                {renderField('Amount', `$${topUp.amount.toFixed(2)}`)}
                {renderField(
                  'Status',
                  topUp.status,
                  topUp.status === 'success'
                    ? 'green'
                    : topUp.status === 'failed'
                    ? 'red'
                    : undefined
                )}
                {renderField('Previous Balance', `$${topUp.previous_balance.toFixed(2)}`)}
                {renderField('New Balance', `$${topUp.new_balance.toFixed(2)}`)}
                {renderField('Note', topUp.note || '--')}
              </Stack>

              <Divider />

              {/* Metadata */}
              <Stack spacing={1.5}>
                {renderField(
                  'Created At',
                  topUp.created_at ? new Date(topUp.created_at).toLocaleString() : '--'
                )}
                {renderField(
                  'Updated At',
                  topUp.updated_at ? new Date(topUp.updated_at).toLocaleString() : '--'
                )}
              </Stack>
            </Stack>
          ) : (
            <Typography textAlign="center" color="text.secondary">
              No details available.
            </Typography>
          )}
        </DialogContent>

        <DialogActions sx={{ justifyContent: 'center', pb: 2 }}>
          <Button
            variant="contained"
            onClick={onClose}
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
            Close
          </Button>
        </DialogActions>
      </Dialog>

      {/* Error Snackbar */}
      <Snackbar
        open={!!error}
        autoHideDuration={4000}
        onClose={() => setError(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert onClose={() => setError(null)} severity="error" sx={{ width: '100%' }}>
          {error}
        </Alert>
      </Snackbar>
    </>
  );
}
