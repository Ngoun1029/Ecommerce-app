'use client';

import { useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Button,
  Box,
  CircularProgress,
} from '@mui/material';
import { addRoles } from '@/services/admins/Roles';
import { AddRolePayload } from '@/types/admins/roles';

type AddRoleDialogProps = {
  open: boolean;
  onClose: () => void;
  onSuccess?: () => void;
};

export default function AddRoleDialog({ open, onClose, onSuccess }: AddRoleDialogProps) {
  const [formData, setFormData] = useState<AddRolePayload>({ name: '', description: '' });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!formData.name.trim() || !formData.description.trim()) return;
    setLoading(true);

    try {
      // ✅ Use your service instead of fetch
      const response = await addRoles(formData);

      console.log('✅ Role created:', response);

      if (onSuccess) onSuccess();
      onClose();
      setFormData({ name: '', description: '' });
    } catch (err) {
      console.error('❌ Error creating role:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      PaperProps={{
        sx: {
          borderRadius: '20px',
          p: 2,
          backdropFilter: 'blur(16px)',
          background: 'rgba(255,255,255,0.9)',
        },
      }}
    >
      <DialogTitle sx={{ fontWeight: 700, textAlign: 'center', color: '#1e293b' }}>
        Add New Role
      </DialogTitle>

      <DialogContent>
        <Box display="flex" flexDirection="column" gap={2} mt={1}>
          <TextField
            label="Role Name"
            variant="outlined"
            fullWidth
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          />
          <TextField
            label="Description"
            variant="outlined"
            fullWidth
            multiline
            minRows={3}
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          />
        </Box>
      </DialogContent>

      <DialogActions sx={{ justifyContent: 'space-between', px: 3, pb: 2 }}>
        <Button
          onClick={onClose}
          sx={{ textTransform: 'none', color: '#64748b', fontWeight: 600 }}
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
            px: 3,
            '&:hover': { background: 'linear-gradient(135deg, #1d4ed8, #3b82f6)' },
          }}
        >
          {loading ? <CircularProgress size={20} color="inherit" /> : 'Save'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
