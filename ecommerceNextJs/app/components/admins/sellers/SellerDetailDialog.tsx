'use client';

import React from 'react';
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
  Grid,
} from '@mui/material';
import { Seller } from '@/types/admins/Seller';

type SellerDetailDialogProps = {
  open: boolean;
  onClose: () => void;
  seller: Seller | null;
};

export default function SellerDetailDialog({ open, onClose, seller }: SellerDetailDialogProps) {
  if (!seller) return null;

  const { user } = seller;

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
        Seller Details
      </DialogTitle>

      <Divider sx={{ mb: 2 }} />

      <DialogContent>
        <Stack spacing={3}>
          {/* Avatar + Basic Info */}
          <Box display="flex" alignItems="center" gap={2}>
            <Avatar
              src={`/images/${user.image}`}
              alt={user.full_name}
              sx={{ width: 80, height: 80 }}
            />
            <Box>
              <Typography variant="body1" fontWeight={600}>
                {user.full_name}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {user.email}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {user.phone}
              </Typography>
            </Box>
          </Box>

          {/* Seller & User Details */}
          <Grid container spacing={2}>
            <Grid item xs={6}>
              <Typography variant="subtitle2" color="text.secondary">
                Gender
              </Typography>
              <Typography variant="body1">{user.gender || '--'}</Typography>
            </Grid>
            <Grid item xs={6}>
              <Typography variant="subtitle2" color="text.secondary">
                Date of Birth
              </Typography>
              <Typography variant="body1">{user.dob || '--'}</Typography>
            </Grid>
            <Grid item xs={6}>
              <Typography variant="subtitle2" color="text.secondary">
                Status
              </Typography>
              <Typography variant="body1">{user.status}</Typography>
            </Grid>
            <Grid item xs={6}>
              <Typography variant="subtitle2" color="text.secondary">
                Role ID
              </Typography>
              <Typography variant="body1">{user.role_id}</Typography>
            </Grid>
            <Grid item xs={6}>
              <Typography variant="subtitle2" color="text.secondary">
                Seller Rating
              </Typography>
              <Typography variant="body1">{seller.rating}</Typography>
            </Grid>
            <Grid item xs={6}>
              <Typography variant="subtitle2" color="text.secondary">
                Balance
              </Typography>
              <Typography variant="body1">${seller.balance.toFixed(2)}</Typography>
            </Grid>
            <Grid item xs={6}>
              <Typography variant="subtitle2" color="text.secondary">
                Created At
              </Typography>
              <Typography variant="body1">
                {seller.created_at ? new Date(seller.created_at).toLocaleString() : '--'}
              </Typography>
            </Grid>
            <Grid item xs={6}>
              <Typography variant="subtitle2" color="text.secondary">
                Updated At
              </Typography>
              <Typography variant="body1">
                {seller.updated_at ? new Date(seller.updated_at).toLocaleString() : '--'}
              </Typography>
            </Grid>
          </Grid>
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
