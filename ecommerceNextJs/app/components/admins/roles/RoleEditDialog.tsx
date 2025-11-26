'use client';

import { useState, useEffect } from 'react';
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
import { editRoles } from '@/services/admins/Roles';
import { EditRolePayload, Role } from '@/types/admins/roles';

type EditRoleDialogProps = {
  open: boolean;
  onClose: () => void;
  onSuccess?: () => void;
  role: Role | null;
};

export default function EditRoleDialog({ open, onClose, onSuccess, role }: EditRoleDialogProps) {
  const [formData, setFormData] = useState<EditRolePayload>({
    id: 0,
    name: '',
    description: '',
  });
  const [loading, setLoading] = useState(false);

  // ✅ Pre-fill form with old values
  useEffect(() => {
    if (role) {
      setFormData({
        id: role.id,
        name: role.name,
        description: role.description || '',
      });
    }
  }, [role]);

  const handleSubmit = async () => {
    if (!formData.name.trim() || !formData.description.trim()) return;
    setLoading(true);

    try {
      await editRoles(formData);
      if (onSuccess) onSuccess();
      onClose();
    } catch (err) {
      console.error('❌ Error updating role:', err);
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
        Edit Role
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
          {loading ? <CircularProgress size={20} color="inherit" /> : 'Update'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
