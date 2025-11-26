'use client';

import {
  Dialog,
  DialogContent,
  IconButton,
  Typography,
  Box,
  Avatar,
  Chip,
  Divider,
  Fade,
} from '@mui/material';
import { X } from 'lucide-react';
import { User } from '@/types/admins/Users';

type UserDetailDialogProps = {
  open: boolean;
  onClose: () => void;
  user?: User | null;
};

export default function UserDetailDialog({ open, onClose, user }: UserDetailDialogProps) {
  if (!user) return null;
  console.log(user.image);
  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="sm"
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
          User Details #{user.id}
        </Typography>
        <IconButton onClick={onClose} size="small">
          <X size={20} />
        </IconButton>
      </Box>

      {/* Content */}
      <DialogContent sx={{ p: 4 }}>
        <Box display="flex" flexDirection="column" alignItems="center" mb={4}>
          <Avatar
            src={
              user.image
                ? `${user.image}`
                : '/default-avatar.png'
            }
            sx={{
              width: 100,
              height: 100,
              mb: 2,
              border: '3px solid #fff',
              boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
            }}
          />
          <Typography variant="h6" fontWeight={700}>
            {user.full_name || '--'}
          </Typography>
          <Chip
            label={user.role?.name?.toUpperCase() || 'USER'}
            sx={{
              mt: 1,
              background:
                user.role?.name === 'admin'
                  ? 'linear-gradient(135deg, #ef4444, #f87171)'
                  : user.role?.name === 'seller'
                    ? 'linear-gradient(135deg, #6366f1, #818cf8)'
                    : 'linear-gradient(135deg, #0ea5e9, #38bdf8)',
              color: 'white',
              fontWeight: 600,
              borderRadius: '8px',
              px: 1.2,
              fontSize: '0.75rem',
              boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
            }}
            size="small"
          />
        </Box>

        <Divider sx={{ mb: 3 }} />

        <Box display="grid" gridTemplateColumns="1fr 1fr" gap={2}>
          <UserInfo label="Email" value={user.email} />
          <UserInfo label="Phone" value={user.phone} />
          <UserInfo label="Gender" value={user.gender} />
          <UserInfo label="Date of Birth" value={user.dob} />
          <UserInfo
            label="Email Verify"
            value={new Date(user.email_verified_at).toLocaleDateString()}
          />
          <UserInfo
            label="Status"
            value={
              <Chip
                label={user.status === 'active' ? 'Active' : 'Inactive'}
                color={user.status === 'active' ? 'success' : 'default'}
                size="small"
                sx={{ borderRadius: '6px', fontWeight: 600 }}
              />
            }
          />
          <UserInfo label="Created At" value={new Date(user.created_at).toLocaleDateString()} />
          <UserInfo label="Updated At" value={new Date(user.updated_at).toLocaleDateString()} />
        </Box>
      </DialogContent>
    </Dialog>
  );
}

// helper subcomponent
function UserInfo({ label, value }: { label: string; value?: React.ReactNode }) {
  return (
    <Box>
      <Typography variant="subtitle2" color="text.secondary" gutterBottom>
        {label}
      </Typography>
      <Box
        sx={{
          fontWeight: 500,
          color: '#111827',
          background: 'rgba(243,244,246,0.5)',
          borderRadius: 1,
          px: 1,
          py: 0.5,
          fontSize: '0.875rem',
          display: 'inline-flex',
          alignItems: 'center',
          gap: 0.5,
        }}
      >
        {typeof value === 'string' || typeof value === 'number' ? value : value || '--'}
      </Box>
    </Box>
  );
}
