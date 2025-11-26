'use client';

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
} from '@mui/material';
import { RequestAsSellers } from '@/types/admins/RequestAsSellers';

type RequestAsSellerDetailDialogProps = {
  open: boolean;
  onClose: () => void;
  request: RequestAsSellers | null;
};

export default function RequestAsSellerDetailDialog({
  open,
  onClose,
  request,
}: RequestAsSellerDetailDialogProps) {
  if (!request) return null;

  return (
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
        Seller Request Details
      </DialogTitle>

      <Divider sx={{ mb: 2 }} />

      <DialogContent>
        <Stack spacing={2}>
          {/* User Info */}
          <Box display="flex" alignItems="center" gap={2}>
            <Avatar
              alt={request.user.full_name}
              src={request.user.image ? `/uploads/${request.user.image}` : '/default.png'}
              sx={{ width: 64, height: 64 }}
            />
            <Box>
              <Typography variant="h6" fontWeight={600}>
                {request.user.full_name}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {request.user.email}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {request.user.phone}
              </Typography>
            </Box>
          </Box>

          <Divider />

          {/* Request Info */}
          <Box>
            <Typography variant="subtitle2" color="text.secondary">
              Description
            </Typography>
            <Typography variant="body1" sx={{ whiteSpace: 'pre-line' }}>
              {request.description || '--'}
            </Typography>
          </Box>

          <Box>
            <Typography variant="subtitle2" color="text.secondary">
              Request Date
            </Typography>
            <Typography variant="body1">
              {new Date(request.request_date).toLocaleString()}
            </Typography>
          </Box>

          <Box>
            <Typography variant="subtitle2" color="text.secondary">
              Status
            </Typography>
            <Typography
              variant="body1"
              fontWeight={600}
              sx={{
                color:
                  request.pending_status === 'approved'
                    ? 'success.main'
                    : request.pending_status === 'rejected'
                      ? 'error.main'
                      : 'warning.main',
                textTransform: 'capitalize',
              }}
            >
              {request.pending_status}
            </Typography>
          </Box>

          <Divider />

          {/* User Extra Info */}
          <Box>
            <Typography variant="subtitle2" color="text.secondary">
              Gender
            </Typography>
            <Typography variant="body1">{request.user.gender || '--'}</Typography>
          </Box>

          <Box>
            <Typography variant="subtitle2" color="text.secondary">
              Date of Birth
            </Typography>
            <Typography variant="body1">{request.user.dob || '--'}</Typography>
          </Box>

          <Box>
            <Typography variant="subtitle2" color="text.secondary">
              Account Status
            </Typography>
            <Typography
              variant="body1"
              fontWeight={600}
              sx={{
                color: request.user.status === 'active' ? 'success.main' : 'error.main',
                textTransform: 'capitalize',
              }}
            >
              {request.user.status}
            </Typography>
          </Box>

          <Box>
            <Typography variant="subtitle2" color="text.secondary">
              Created At
            </Typography>
            <Typography variant="body1">{new Date(request.created_at).toLocaleString()}</Typography>
          </Box>

          <Box>
            <Typography variant="subtitle2" color="text.secondary">
              Updated At
            </Typography>
            <Typography variant="body1">{new Date(request.updated_at).toLocaleString()}</Typography>
          </Box>
        </Stack>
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
  );
}
