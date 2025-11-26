'use client';
import React, { useState } from 'react';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import TextField from '@mui/material/TextField';
import CircularProgress from '@mui/material/CircularProgress';
import Alert from '@mui/material/Alert';

export default function RequestAsSeller() {
  const [open, setOpen] = useState(false);
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<boolean>(false);

  const openDialog = () => {
    setError(null);
    setSuccess(false);
    setDescription('');
    setOpen(true);
  };
  const closeDialog = () => setOpen(false);

  const handleSubmit = async () => {
    setError(null);
    setSuccess(false);
    if (!description.trim()) {
      setError('Please enter a description');
      return;
    }
    setLoading(true);
    try {
      const res = await fetch('/api/request-as-seller', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ description }),
      });
      const json = await res.json();
      if (!res.ok || json?.ok === false) {
        setError(json?.error || 'Request failed');
      } else {
        setSuccess(true);
        // Optionally close after a short delay
        setTimeout(() => {
          setOpen(false);
        }, 900);
      }
    } catch (e: any) {
      setError(String(e?.message ?? e));
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Button variant="contained" color="primary" onClick={openDialog}>
        Request to become a seller
      </Button>

      <Dialog open={open} onClose={closeDialog} fullWidth maxWidth="sm">
        <DialogTitle>Request to become a seller</DialogTitle>
        <DialogContent>
          {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
          {success && <Alert severity="success" sx={{ mb: 2 }}>Request submitted — we'll review it soon.</Alert>}
          <TextField
            label="Describe why you'd like to sell"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            minRows={4}
            multiline
            fullWidth
            autoFocus
            disabled={loading || success}
            placeholder="Tell us what you plan to sell, your experience, store name, etc."
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={closeDialog} disabled={loading}>Cancel</Button>
          <Button onClick={handleSubmit} variant="contained" disabled={loading || success} startIcon={loading ? <CircularProgress size={16} /> : null}>
            {loading ? 'Sending...' : 'Send request'}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}
