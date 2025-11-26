'use client';

import { useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Typography,
  Button,
  Divider,
} from '@mui/material';
import { Role } from '@/types/admins/Roles';
import { deleteRoles } from '@/services/admins/Roles';

type RoleDeleteDialogProps = {
  open: boolean;
  onClose: () => void;
  role: Role | null;
  onDeleted: () => void; // callback after deletion
};

export default function RoleDeleteDialog({
  open,
  onClose,
  role,
  onDeleted,
}: RoleDeleteDialogProps) {
  const [loading, setLoading] = useState(false);

  if (!role) return null;

  const handleDelete = async () => {
    setLoading(true);
    try {
      await deleteRoles(role.id);
      onDeleted();
      onClose();
      alert(`Role "${role.name}" deleted successfully!`);
    } catch (err) {
      console.error(err);
      alert('Failed to delete role.');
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
          color: '#b91c1c',
        }}
      >
        Confirm Delete
      </DialogTitle>

      <Divider sx={{ mb: 2 }} />

      <DialogContent>
        <Typography variant="body1" textAlign="center">
          Are you sure you want to delete the role <strong>{role.name}</strong>? This action cannot
          be undone.
        </Typography>
      </DialogContent>

      <DialogActions sx={{ justifyContent: 'center', gap: 2, pt: 2 }}>
        <Button
          variant="outlined"
          onClick={onClose}
          sx={{
            textTransform: 'none',
            borderRadius: '10px',
            px: 3,
            color: '#1e293b',
            borderColor: '#cbd5e1',
            '&:hover': {
              borderColor: '#94a3b8',
            },
          }}
          disabled={loading}
        >
          Cancel
        </Button>

        <Button
          variant="contained"
          onClick={handleDelete}
          sx={{
            background: 'linear-gradient(135deg, #ef4444, #f87171)',
            color: 'white',
            fontWeight: 600,
            textTransform: 'none',
            borderRadius: '10px',
            px: 4,
            '&:hover': {
              background: 'linear-gradient(135deg, #b91c1c, #f87171)',
            },
          }}
          disabled={loading}
        >
          {loading ? 'Deleting...' : 'Delete'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
