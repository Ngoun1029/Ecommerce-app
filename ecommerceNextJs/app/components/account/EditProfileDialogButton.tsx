'use client';
import React from 'react';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import IconButton from '@mui/material/IconButton';
import CloseIcon from '@mui/icons-material/Close';
import Box from '@mui/material/Box';
import ProfileForm from '@/components/account/ProfileForm';
import { fetchProfile } from '@/services/client/accountClient';
import CircularProgress from '@mui/material/CircularProgress';
import type { BuyerProfile } from '@/types/User';

export default function EditProfileDialogButton({
  initial,
  onSave,
}: {
  initial?: BuyerProfile | null;
  onSave: (payload: Partial<BuyerProfile>) => Promise<boolean>;
}) {
  const [open, setOpen] = React.useState(false);
  const [loading, setLoading] = React.useState(false);
  const [freshInitial, setFreshInitial] = React.useState<BuyerProfile | null | undefined>(initial);
  const handleClose = () => setOpen(false);

  return (
    <>
      <Button
        variant="contained"
        color="error"
        disabled={loading}
        onClick={async () => {
          // Fetch freshest profile once before opening the dialog to avoid nested/repeated API calls
          try {
            setLoading(true);
            const p = (await fetchProfile()) as BuyerProfile;
            // Normalize gender and DOB to the expected shapes for the form
            const normalizeGender = (g: unknown) => {
              if (!g) return undefined;
              const s = String(g).toLowerCase();
              if (s.startsWith('m')) return 'male';
              if (s.startsWith('f')) return 'female';
              return 'other';
            };
            const normalizeDOB = (d: unknown) => {
              if (!d) return undefined;
              const s = String(d);
              // If already ISO YYYY-MM-DD, keep
              if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
              const parsed = p.user?.dob ? new Date(p.user.dob as string) : new Date(s);
              if (isNaN(parsed.getTime())) return s;
              return parsed.toISOString().slice(0, 10);
            };
            try {
              const g = normalizeGender((p as any).gender ?? p.user?.gender);
              if (g) {
                (p as any).gender = g;
                if (p.user) (p.user as any).gender = g;
              }
              const dob = normalizeDOB((p as any).birth_date ?? p.user?.dob);
              if (dob) {
                (p as any).birth_date = dob;
                if (p.user) (p.user as any).dob = dob;
              }
            } catch {
              // ignore normalization errors
            }

            setFreshInitial(p as BuyerProfile);
          } catch {
            // ignore and fall back to provided initial
          } finally {
            setLoading(false);
          }
          setOpen(true);
        }}
      >
        {loading ? <CircularProgress size={20} color="inherit" /> : 'Edit Profile'}
      </Button>
      <Dialog open={open} onClose={handleClose} fullWidth maxWidth="sm">
        <DialogTitle
          sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}
        >
          Edit Profile
          <IconButton size="small" onClick={handleClose} aria-label="close">
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        <DialogContent>
          <Box sx={{ pt: 1 }}>
            <ProfileForm
              initial={freshInitial ?? initial ?? undefined}
              onSubmit={async (payload) => {
                const ok = await onSave(payload);
                if (ok) setOpen(false);
                return ok;
              }}
            />
          </Box>
        </DialogContent>
      </Dialog>
    </>
  );
}
