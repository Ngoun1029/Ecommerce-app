"use client";
import React from 'react';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import Button from '@mui/material/Button';
import { AddressForm } from '@/components/account';

export default function AddAddressDialog({
  open,
  onClose,
  onCreated,
}: {
  open: boolean;
  onClose: () => void;
  onCreated: (payload: any) => Promise<boolean> | boolean;
}) {
  const [submitting, setSubmitting] = React.useState(false);

  const handleSubmit = async (payload: any) => {
    if (submitting) return false;
    setSubmitting(true);
    try {
      const ok = await onCreated(payload);
      return ok;
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>Add New Address</DialogTitle>
      <DialogContent dividers>
        <AddressForm initial={undefined} onSubmit={handleSubmit} />
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} disabled={submitting}>Close</Button>
      </DialogActions>
    </Dialog>
  );
}
