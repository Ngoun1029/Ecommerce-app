'use client';

import React, { useEffect, useState } from 'react';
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
  CircularProgress,
  Snackbar,
  Alert,
} from '@mui/material';
import { me } from '@/services/admins/profiles';
import { profile } from '@/types/admins/profiles';

type ProfileDetailDialogProps = {
  open: boolean;
  onClose: () => void;
};

export default function ProfileDetailDialog({ open, onClose }: ProfileDetailDialogProps) {
  const [profileData, setProfileData] = useState<profile | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Fetch profile when dialog opens
  useEffect(() => {
    if (!open) return;

    const fetchProfile = async () => {
      setLoading(true);
      setError(null);
      setProfileData(null);

      try {
        const res = await me();
        if (res.status === 'success' && res.data?.user) {
          setProfileData(res.data.user);
        } else {
          setError('Failed to load profile details.');
        }
      } catch (err) {
        console.error(err);
        setError('Something went wrong while fetching profile data.');
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [open]);

  const renderField = (label: string, value?: React.ReactNode) => (
    <Box>
      <Typography variant="subtitle2" color="text.secondary">
        {label}
      </Typography>
      <Typography variant="body1" sx={{ fontWeight: 500, color: 'text.primary' }}>
        {value || '--'}
      </Typography>
    </Box>
  );

  return (
    <>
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
          Profile Details
        </DialogTitle>

        <Divider sx={{ mb: 2 }} />

        <DialogContent>
          {loading ? (
            <Box display="flex" justifyContent="center" alignItems="center" minHeight={250}>
              <CircularProgress />
            </Box>
          ) : profileData ? (
            <Stack spacing={3}>
              {/* User Info */}
              <Box display="flex" alignItems="center" gap={2}>
                <Avatar
                  src={profileData.image}
                  alt={profileData.full_name}
                  sx={{ width: 80, height: 80 }}
                />
                <Box>
                  <Typography variant="h6" fontWeight={600}>
                    {profileData.full_name}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {profileData.email}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {profileData.phone}
                  </Typography>
                </Box>
              </Box>

              <Divider />

              {/* Profile Fields */}
              <Stack spacing={1.5}>
                {renderField('Full Name', profileData.full_name)}
                {renderField('Email', profileData.email)}
                {renderField('Phone', profileData.phone)}
                {renderField('Gender', profileData.gender)}
                {renderField('Role', profileData.role?.name || '--')}
              </Stack>
            </Stack>
          ) : (
            <Typography textAlign="center" color="text.secondary">
              No profile data available.
            </Typography>
          )}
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

      {/* Error Snackbar */}
      <Snackbar
        open={!!error}
        autoHideDuration={4000}
        onClose={() => setError(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert onClose={() => setError(null)} severity="error" sx={{ width: '100%' }}>
          {error}
        </Alert>
      </Snackbar>
    </>
  );
}
