"use client";
import React, { useState } from 'react';
import { topUp as clientTopUp } from '@/services/client/accountClient';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import CircularProgress from '@mui/material/CircularProgress';

type TopUpDialogProps = {
  open: boolean;
  onClose: () => void;
  // callback receives refreshed profile object (if available)
  onSuccess?: (profile: any) => void;
};

export default function TopUpDialog({ open, onClose, onSuccess }: TopUpDialogProps) {
  const [amount, setAmount] = useState<number | ''>('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async () => {
    setError(null);
    if (!amount || typeof amount !== 'number' || amount <= 0) {
      setError('Enter a valid amount greater than 0');
      return;
    }
    setLoading(true);
    try {
      const json = await clientTopUp(amount).catch(() => null) as any;
      // Expect the internal API to return an object that may include `profile`
      const profile = json?.profile ?? (json?.data?.profile ?? null);
      if (onSuccess && profile) onSuccess(profile);

      setLoading(false);
      onClose();
      // provide a lightweight user feedback
      try { window.alert('Top up successful'); } catch {}
    } catch (err: any) {
      setError(err?.message || 'Top up failed');
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="xs">
      <DialogTitle>Top up wallet</DialogTitle>
      <DialogContent>
        <Typography variant="body2" sx={{ mb: 1 }}>
          Enter the amount you would like to add to your app wallet.
        </Typography>
        <TextField
          autoFocus
          label="Amount"
          type="number"
          fullWidth
          value={amount}
          onChange={(e) => setAmount(e.target.value === '' ? '' : Number(e.target.value))}
          inputProps={{ min: 1, step: 1 }}
        />
        {error && (
          <Typography color="error" variant="caption" sx={{ display: 'block', mt: 1 }}>
            {error}
          </Typography>
        )}
      </DialogContent>
      <DialogActions sx={{ px: 3, py: 2 }}>
        <Button onClick={onClose} disabled={loading}>Cancel</Button>
        <Button variant="contained" onClick={handleSubmit} disabled={loading} startIcon={loading ? <CircularProgress size={16} /> : null}>
          Top up
        </Button>
      </DialogActions>
    </Dialog>
  );
}
