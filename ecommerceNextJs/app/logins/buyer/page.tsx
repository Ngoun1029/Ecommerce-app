'use client';
import React, { useState } from 'react';
import { login } from '@/services/client/authClient';
import { useRouter } from 'next/navigation';
import {
  Box,
  Typography,
  TextField,
  Button,
  Stack,
  IconButton,
  InputAdornment,
  Checkbox,
  FormControlLabel,
} from '@mui/material';
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';
import Link from 'next/link';
import { no } from 'zod/v4/locales';

const DEFAULT_REDIRECT = '/';

export default function BuyerLoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [remember, setRemember] = useState(false);
  const router = useRouter();

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (loading) return;

    setLoading(true);
    setError(null);

    try {
      const data = await login({ email, password, remember });
      if (data && data.status === 'success') {
        try {
          // Hydrate user immediately to avoid a brief unauthenticated state during redirect
          if (typeof window !== 'undefined' && data.bootstrapUser) {
            const detail = { user: data.bootstrapUser } as any;
            window.dispatchEvent(new CustomEvent('me-refreshed', { detail }));
          }
          // Redundantly set a non-HttpOnly cookie so middleware lets the user into /account immediately
          // Server also sets this cookie; this is a safety net for edge cases where the browser delays Set-Cookie
          const maxAge = remember ? 60 * 60 * 24 * 30 : 60 * 60 * 24;
          document.cookie = `logged_in=1; Max-Age=${maxAge}; Path=/; SameSite=Lax`;
          try {
            const role = ((data as any)?.bootstrapUser?.role as string) || 'buyer';
            document.cookie = `user_role=${encodeURIComponent(role)}; Max-Age=${maxAge}; Path=/; SameSite=Lax`;
          } catch {}
          // Seed a short-lived bootstrap_profile cookie to unblock the server-render of /account/profile
          try {
            if (data.bootstrapProfile) {
              const payload = encodeURIComponent(JSON.stringify(data.bootstrapProfile));
              document.cookie = `bootstrap_profile=${payload}; Max-Age=${60 * 2}; Path=/; SameSite=Lax`;
            }
          } catch {}
        } catch {}
        router.replace(data.redirect || DEFAULT_REDIRECT);
      } else {
        setError(data?.message || 'Login failed');
      }
    } catch (err: any) {
      // Preserve previous behavior for common HTTP statuses
      if (err && /403/.test(String(err.message))) {
        setError('This account is not a buyer. Try another login option.');
      } else if (err && /401/.test(String(err.message))) {
        setError('Invalid email or password');
      } else {
        console.error(err);
        setError('Something went wrong');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: { xs: 'column', md: 'row' },
      }}
    >
      {/* LEFT - FORM */}
      <Box
        sx={{
          flex: 1,
          px: { xs: 3, sm: 4, md: 6 },
          py: { xs: 4, md: 6 },
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          width: '100%',
          maxWidth: { xs: '100%', md: '600px' }, // <== FIXED: stays contained
          mx: 'auto',
        }}
      >
        {/* Logo */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Box sx={{ width: 22, height: 22, borderRadius: '6px', bgcolor: '#6A5BFF' }} />
          <Typography variant="h6" fontWeight={700}>
            Exclusive
          </Typography>
        </Box>

        {/* Heading */}
        <Box sx={{ mt: 3 }}>
          <Typography
            fontWeight={800}
            sx={{
              fontSize: { xs: '1.8rem', sm: '2.2rem', md: '2.6rem' },
              mb: 1,
            }}
          >
            Login
          </Typography>

          <Typography sx={{ color: 'text.secondary', maxWidth: 450 }}>
            Sign in to continue shopping, manage your orders, and access your buyer dashboard.
          </Typography>
        </Box>

        {/* Form */}
        <Box component="form" onSubmit={onSubmit} sx={{ mt: 3 }}>
          <Typography variant="caption" color="text.secondary">
            Email
          </Typography>

          <TextField
            fullWidth
            required
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter your email"
            sx={{ my: 1.2 }}
          />

          <Typography variant="caption" color="text.secondary">
            Password
          </Typography>

          <TextField
            fullWidth
            required
            type={showPassword ? 'text' : 'password'}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter your password"
            sx={{ my: 1.2 }}
            InputProps={{
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton onClick={() => setShowPassword((v) => !v)}>
                    {showPassword ? <VisibilityOff /> : <Visibility />}
                  </IconButton>
                </InputAdornment>
              ),
            }}
          />

          <Stack direction="row" alignItems="center" justifyContent="space-between">
            <FormControlLabel
              control={
                <Checkbox checked={remember} onChange={(e) => setRemember(e.target.checked)} />
              }
              label="Remember Me"
            />

            <Typography>
              <Link
                href="/forgot-password"
                style={{ fontSize: 14, color: '#6A5BFF', textDecorationLine: 'none' }}
              >
                Forgot Password?
              </Link>
            </Typography>
          </Stack>

          {error && (
            <Typography color="error" sx={{ mt: 1 }}>
              {error}
            </Typography>
          )}

          <Button
            type="submit"
            fullWidth
            variant="contained"
            disabled={loading || !email || !password}
            sx={{
              mt: 2,
              py: 1.3,
              fontWeight: 600,
              borderRadius: 2,
              bgcolor: '#6A5BFF',
              '&:hover': { bgcolor: '#5A4BE0' },
            }}
          >
            {loading ? 'Logging In…' : 'Log In'}
          </Button>

          <Stack direction="row" justifyContent="center" spacing={1} sx={{ mt: 3 }}>
            <Typography color="text.secondary">New to Exclusive?</Typography>
            <Typography>
              <Link href="/signup" style={{ color: '#6A5BFF', textDecorationLine: 'none' }}>
                Create account
              </Link>
            </Typography>
          </Stack>
        </Box>
      </Box>

      {/* RIGHT SIDE */}
      <Box
        sx={{
          flex: 1,
          display: { xs: 'none', md: 'flex' },
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
          p: 6,
          background: 'linear-gradient(135deg, #6A5BFF 0%, #4E38D0 100%)',
          color: '#fff',
          textAlign: 'center',
        }}
      >
        <Typography fontWeight={800} sx={{ fontSize: { md: '2.4rem', lg: '2.8rem' }, mb: 2 }}>
          Shop Better, Faster.
        </Typography>

        <Typography sx={{ maxWidth: 420, opacity: 0.9, mb: 4 }}>
          Track your orders, manage saved items, and enjoy personalized recommendations—all in one
          place.
        </Typography>

        <Box
          sx={{
            width: '100%',
            maxWidth: 440,
            bgcolor: 'rgba(255,255,255,0.15)',
            p: 3,
            borderRadius: 3,
            backdropFilter: 'blur(4px)',
          }}
        >
          <Typography fontWeight={700} sx={{ mb: 1 }}>
            Why Buy with Sellora?
          </Typography>

          <Stack spacing={1.3}>
            <Typography>✓ Fast delivery within 1–3 days</Typography>
            <Typography>✓ Buyer protection on every order</Typography>
            <Typography>✓ Exclusive discounts and rewards</Typography>
            <Typography>✓ Wishlist & smart recommendations</Typography>
          </Stack>
        </Box>
      </Box>
    </Box>
  );
}
