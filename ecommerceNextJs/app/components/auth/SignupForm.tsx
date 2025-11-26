'use client';
import React from 'react';
import { useRouter } from 'next/navigation';
import { useMe } from '@/hooks/useMe';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import MenuItem from '@mui/material/MenuItem';
import Snackbar from '@mui/material/Snackbar';
import Alert from '@mui/material/Alert';

const schema = z
  .object({
    full_name: z.string().min(2, 'Your name is required'),
    email: z.string().email('Enter a valid email'),
    phone: z.string().optional(),
    gender: z.string().optional(),
    dob: z.string().optional(),
    password: z.string().min(6, 'Min 6 characters'),
    password_confirmation: z.string().min(6, 'Confirm your password'),
    // image removed: signups no longer accept profile image upload
  })
  .refine((vals) => vals.password === vals.password_confirmation, {
    path: ['password_confirmation'],
    message: 'Passwords do not match',
  });

export type SignupValues = z.infer<typeof schema>;

export default function SignupForm({
  action,
}: {
  action: (
    formData: FormData,
  ) => Promise<{ ok: boolean; error?: string; fieldErrors?: Record<string, string> }>;
}) {
  const router = useRouter();
  const { refresh } = useMe();

  const {
    register,
    handleSubmit,
    setError,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<SignupValues>({
    resolver: zodResolver(schema),
    defaultValues: { gender: '', dob: '' },
  });
  const [toast, setToast] = React.useState<{
    open: boolean;
    message: string;
    severity: 'success' | 'error';
  }>({ open: false, message: '', severity: 'success' });
  // No image upload on signup — keep form simpler

  const onSubmit = async (vals: SignupValues) => {
  const fd = new FormData();
    fd.append('full_name', vals.full_name);
    fd.append('email', vals.email);
    fd.append('password', vals.password);
    fd.append('password_confirmation', vals.password_confirmation);
    if (vals.phone) fd.append('phone', vals.phone);
  if (vals.gender) fd.append('gender', vals.gender);
  if (vals.dob) fd.append('dob', vals.dob);
  // image intentionally omitted on signup
    const res = await action(fd);
    if (res.ok) {
      setToast({ open: true, message: 'Account created! Redirecting…', severity: 'success' });
      // Refresh client-side user cache so header and other client components update
      try {
        // Ensure a non-HttpOnly client cookie exists so header logic sees logged_in immediately
        try {
          const maxAge = 60 * 60 * 24; // 1 day
          document.cookie = `logged_in=1; Max-Age=${maxAge}; Path=/; SameSite=Lax`;
        } catch {}
        await refresh?.();
      } catch {}
      // navigate to buyer home page
      try {
        router.push('/');
      } catch {
        // ignore navigation errors in unusual runtimes
      }
      return;
    } else {
      if (res.fieldErrors) {
        Object.entries(res.fieldErrors).forEach(([k, v]) => {
          const key = k as keyof SignupValues;
          setError(key, { type: 'server', message: v });
        });
      }
      setToast({ open: true, message: res.error || 'Registration failed', severity: 'error' });
    }
  };

  return (
    <Paper sx={{ p: { xs: 2, sm: 3 }, maxWidth: 520, width: '100%', mx: 'auto' }}>
      <Typography variant="h5" fontWeight={800} mb={1}>
        Create an account
      </Typography>
      <Typography variant="body2" color="text.secondary" mb={3}>
        Join us and start shopping in seconds.
      </Typography>
      <form onSubmit={handleSubmit(onSubmit)} encType="multipart/form-data">
        <Stack spacing={2}>
          {/* No profile image upload during signup */}
          <TextField
            label="Full name"
            fullWidth
            {...register('full_name')}
            error={!!errors.full_name}
            helperText={errors.full_name?.message}
          />
          <TextField
            type="email"
            label="Email"
            fullWidth
            {...register('email')}
            error={!!errors.email}
            helperText={errors.email?.message}
          />
          <TextField
            label="Phone (optional)"
            fullWidth
            {...register('phone')}
            error={!!errors.phone}
            helperText={errors.phone?.message}
          />
          <TextField
            select
            label="Gender (optional)"
            fullWidth
            {...register('gender')}
            error={!!errors.gender}
            helperText={errors.gender?.message}
          >
            <MenuItem value="">Prefer not to say</MenuItem>
            <MenuItem value="Male">Male</MenuItem>
            <MenuItem value="Female">Female</MenuItem>
            <MenuItem value="Other">Other</MenuItem>
          </TextField>
          <TextField
            type="date"
            label="Date of birth"
            fullWidth
            InputLabelProps={{ shrink: true }}
            {...register('dob')}
            error={!!errors.dob}
            helperText={errors.dob?.message}
          />
          <Divider textAlign="left">Password</Divider>
          <TextField
            type="password"
            label="Password"
            fullWidth
            {...register('password')}
            error={!!errors.password}
            helperText={errors.password?.message}
          />
          <TextField
            type="password"
            label="Confirm password"
            fullWidth
            {...register('password_confirmation')}
            error={!!errors.password_confirmation}
            helperText={errors.password_confirmation?.message}
          />
          <Button type="submit" variant="contained" size="large" disabled={isSubmitting}>
            {isSubmitting ? 'Creating account…' : 'Create account'}
          </Button>

          {/* Social signup placeholders */}
          <Divider>or</Divider>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
            <Button
              variant="outlined"
              fullWidth
              startIcon={
                <svg width="20" height="20" viewBox="0 0 24 24" fill="#1877F2">
                  <path d="M22 12.06C22 6.503 17.523 2 12 2S2 6.503 2 12.06c0 5.018 3.657 9.177 8.438 9.94v-7.03H7.898v-2.91h2.54V9.845c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.47h-1.26c-1.243 0-1.63.774-1.63 1.567v1.88h2.773l-.443 2.91h-2.33V22c4.78-.763 8.437-4.922 8.437-9.94z" />
                </svg>
              }
              sx={{ textTransform: 'none' }}
            >
              Continue with Facebook
            </Button>
            <Button
              variant="outlined"
              fullWidth
              startIcon={
                <svg width="20" height="20" viewBox="0 0 24 24">
                  <path
                    fill="#EA4335"
                    d="M12 10.2v3.6h4.99c-.22 1.16-.9 2.14-1.92 2.79l3.1 2.41C20.03 17.8 21 15.6 21 13c0-1.02-.17-2-.49-2.9H12z"
                  />
                  <path
                    fill="#34A853"
                    d="M6.53 14.32A5.996 5.996 0 0 1 6 12c0-.8.15-1.56.42-2.26l-3.1-2.42A9.966 9.966 0 0 0 2 12c0 1.62.39 3.15 1.08 4.5l3.45-2.18z"
                  />
                  <path
                    fill="#4A90E2"
                    d="M12 22c2.7 0 4.97-.9 6.63-2.44l-3.1-2.41c-.9.6-2.05.95-3.53.95-2.71 0-5-1.83-5.82-4.31l-3.45 2.18C4.16 19.88 7.77 22 12 22z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M18.63 19.56C20.17 18 21.14 15.8 21.14 13c0-1.02-.17-2-.49-2.9H12v3.6h4.99c-.22 1.16-.9 2.14-1.92 2.79l3.56 2.82z"
                  />
                </svg>
              }
              sx={{ textTransform: 'none' }}
            >
              Continue with Google
            </Button>
          </Stack>
        </Stack>
      </form>
      <Snackbar
        open={toast.open}
        autoHideDuration={3000}
        onClose={() => setToast((t) => ({ ...t, open: false }))}
      >
        <Alert
          severity={toast.severity}
          variant="filled"
          onClose={() => setToast((t) => ({ ...t, open: false }))}
        >
          {toast.message}
        </Alert>
      </Snackbar>
    </Paper>
  );
}
