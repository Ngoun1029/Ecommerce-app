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

const DEFAULT_REDIRECT = '/';

export default function SellerLoginPage() {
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
      const data = await login({ email, password, remember, role: 'seller' });

      if (data && data.status === 'success') {
        const maxAge = 60 * 60 * 24; // 1 day
        document.cookie = `logged_in=1; Max-Age=${maxAge}; Path=/; SameSite=Lax`;
        document.cookie = `user_role=seller; Max-Age=${maxAge}; Path=/; SameSite=Lax`;

        if (data.bootstrapUser) {
          window.dispatchEvent(
            new CustomEvent('me-refreshed', { detail: { user: data.bootstrapUser } }),
          );
        }
        router.replace('/seller');
      } else {
        setError(data?.message || 'Login failed');
      }
    } catch (err: any) {
      if (/403/.test(String(err.message))) {
        setError('This account is not a seller. Try using Buyer Login.');
      } else if (/401/.test(String(err.message))) {
        setError('Invalid email or password');
      } else {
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
            Sign in to continue shopping, manage your orders, and access your Seller dashboard.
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
          position: 'relative',
          display: { xs: 'none', md: 'block' },
        }}
      >
        <Box
          sx={{
            position: 'absolute',
            inset: 0,
            background:
              'radial-gradient(1200px 600px at 20% 0%, #7C6DFF 0%, transparent 60%), radial-gradient(1200px 600px at 100% 100%, #5A4BE0 0%, transparent 60%), linear-gradient(135deg, #6A5BFF 0%, #5338DA 100%)',
          }}
        />

        <Box
          sx={{
            position: 'relative',
            height: '100%',
            minHeight: '100vh',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            alignItems: 'center',
            color: '#fff',
            px: { xs: 3, md: 6 },
          }}
        >
          <Typography variant="h4" fontWeight={900} align="center" sx={{ maxWidth: 520, mb: 1 }}>
            Manage your store with powerful tools.
          </Typography>
          <Typography align="center" sx={{ opacity: 0.9, mb: 4 }}>
            Track sales, manage inventory, and grow your customer base with Sellora Seller Center.
          </Typography>

          {/* Stats Cards */}
          <Box
            sx={{
              width: '100%',
              maxWidth: 640,
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)' },
              gap: 2,
            }}
          >
            {/* Card 1 */}
            <Box
              sx={{
                bgcolor: '#ffffff',
                color: '#1a1a1a',
                p: 2,
                borderRadius: 2,
                boxShadow: '0 10px 30px rgba(0,0,0,0.15)',
              }}
            >
              <Typography variant="caption" color="text.secondary">
                Total Sales
              </Typography>
              <Typography variant="h5" fontWeight={800}>
                $8,450
              </Typography>
              <Box
                sx={{
                  mt: 1,
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 0.5,
                  bgcolor: '#EEF2FF',
                  color: '#5338DA',
                  px: 1,
                  py: 0.2,
                  borderRadius: 999,
                }}
              >
                +18%
              </Box>
            </Box>

            {/* Card 2 */}
            <Box
              sx={{
                bgcolor: 'rgba(255,255,255,0.25)',
                p: 2,
                borderRadius: 2,
                border: '1px solid rgba(255,255,255,0.4)',
              }}
            >
              <Typography variant="caption" sx={{ color: '#fff' }}>
                Products
              </Typography>
              <Typography variant="h6" fontWeight={700}>
                120
              </Typography>
            </Box>

            {/* Card 3 */}
            <Box sx={{ bgcolor: '#fff', color: '#1a1a1a', p: 2, borderRadius: 2 }}>
              <Typography variant="caption" color="text.secondary">
                Positive Reviews
              </Typography>
              <Typography variant="h6" fontWeight={800}>
                97%
              </Typography>
            </Box>

            {/* Card 4 */}
            <Box
              sx={{
                bgcolor: 'rgba(255,255,255,0.25)',
                p: 2,
                borderRadius: 2,
                border: '1px solid rgba(255,255,255,0.4)',
              }}
            >
              <Typography variant="caption" sx={{ color: '#fff' }}>
                Recent Orders
              </Typography>
              <Stack spacing={0.6} sx={{ mt: 1 }}>
                {['Wireless Earbuds', 'Smart Watch', 'Bluetooth Speaker'].map((item) => (
                  <Box key={item} sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Box sx={{ width: 8, height: 8, bgcolor: '#8A7DFF', borderRadius: '50%' }} />
                    <Typography variant="body2" sx={{ color: '#fff' }}>
                      {item}
                    </Typography>
                  </Box>
                ))}
              </Stack>
            </Box>
          </Box>
        </Box>
      </Box>
    </Box>
  );
}
