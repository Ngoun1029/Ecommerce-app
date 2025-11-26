'use client';

import {
  Dialog,
  DialogContent,
  DialogActions,
  IconButton,
  Typography,
  Box,
  Avatar,
  Button,
  Fade,
  CircularProgress,
} from '@mui/material';
import { X } from 'lucide-react';
import { useState } from 'react';
import { banUser, unbanUser } from '@/services/admins/user';
import { User } from '@/types/admins/Users';

type UserBanDialogProps = {
  open: boolean;
  onClose: () => void;
  user?: User | null;
  onActionComplete?: () => void; // optional callback to refresh the table
};

export default function UserBanDialog({
  open,
  onClose,
  user,
  onActionComplete,
}: UserBanDialogProps) {
  const [loading, setLoading] = useState(false);

  if (!user) return null;

  const handleAction = async () => {
    try {
      setLoading(true);
      if (user.status === 'active') {
        await banUser(user.id);
      } else {
        await unbanUser(user.id);
      }
      onActionComplete?.();
      onClose();
    } catch (error) {
      console.error('Failed to update user status:', error);
    } finally {
      setLoading(false);
    }
  };

  const isBanned = user.status !== 'active';
  const title = isBanned ? 'Unban User' : 'Ban User';
  const description = isBanned
    ? `Are you sure you want to unban this user? They will regain access to their account.`
    : `Are you sure you want to ban this user? They will lose access to their account.`;

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="xs"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: 4,
          overflow: 'hidden',
          backdropFilter: 'blur(18px)',
          background: 'rgba(255, 255, 255, 0.75)',
          boxShadow: '0 8px 40px rgba(0,0,0,0.12)',
          transition: 'all 0.3s ease',
        },
      }}
      TransitionComponent={Fade}
    >
      {/* Header */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          px: 3,
          py: 2,
          background: 'linear-gradient(135deg, #f3f4f6 0%, #ffffff 100%)',
          borderBottom: '1px solid rgba(0,0,0,0.05)',
        }}
      >
        <Typography variant="h6" fontWeight={700}>
          {title}
        </Typography>
        <IconButton onClick={onClose} size="small">
          <X size={20} />
        </IconButton>
      </Box>

      {/* Content */}
      <DialogContent sx={{ p: 4, textAlign: 'center' }}>
        <Avatar
          src={
            user.image
              ? `${user.image}`
              : '/default-avatar.png'
          }
          sx={{
            width: 90,
            height: 90,
            mx: 'auto',
            mb: 2,
            border: '3px solid #fff',
            boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
          }}
        />
        <Typography variant="h6" fontWeight={600}>
          {user.full_name}
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 1, mb: 3 }}>
          {description}
        </Typography>

        <Typography variant="body2" color="text.secondary">
          <strong>Email:</strong> {user.email}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          <strong>Role:</strong> {user.role?.name?.toUpperCase()}
        </Typography>
      </DialogContent>

      {/* Actions */}
      <DialogActions sx={{ px: 3, pb: 3, gap: 1 }}>
        <Button
          onClick={onClose}
          variant="outlined"
          color="inherit"
          sx={{ borderRadius: 2, textTransform: 'none' }}
        >
          Cancel
        </Button>
        <Button
          onClick={handleAction}
          variant="contained"
          color={isBanned ? 'success' : 'error'}
          disabled={loading}
          sx={{
            borderRadius: 2,
            textTransform: 'none',
            minWidth: 120,
          }}
        >
          {loading ? (
            <CircularProgress size={20} color="inherit" />
          ) : isBanned ? (
            'Unban User'
          ) : (
            'Ban User'
          )}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
