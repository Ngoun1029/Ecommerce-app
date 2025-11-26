'use client';
import React, { useState } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import Link from 'next/link';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (loading) return;
    setLoading(true);
    setError(null);
    try {
      // Placeholder submit; wire to your API when ready
      await new Promise((r) => setTimeout(r, 600));
      setDone(true);
    } catch {
      setError('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Box
        sx={{
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          p: 2,
          background:
            'radial-gradient(600px 300px at 20% -10%, rgba(106,91,255,0.18) 0%, transparent 60%),\
           radial-gradient(600px 300px at 100% 110%, rgba(83,56,218,0.20) 0%, transparent 60%),\
           #f8f9ff',
        }}
      >
        <Box
          sx={{
            width: '100%',
            maxWidth: 560,
            p: { xs: 3, md: 4 },
            borderRadius: 3,
            boxShadow: '0 10px 30px rgba(0,0,0,0.08)',
            bgcolor: '#fff',
            border: '1px solid rgba(106,91,255,0.12)',
          }}
        >
          {/* Brand */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
            <Box sx={{ width: 20, height: 20, borderRadius: '50%', border: '2px solid #6A5BFF' }} />
            <Typography variant="h6" fontWeight={700}>
              Sellora
            </Typography>
          </Box>
          <Typography variant="h4" fontWeight={800} gutterBottom>
            Forgot Password
          </Typography>
          <Typography color="text.secondary" sx={{ mb: 3 }}>
            Enter the email associated with your account and we’ll send you a link to reset your
            password.
          </Typography>

          {done ? (
            <Box>
              <Typography variant="subtitle1" fontWeight={700} color="success.main" gutterBottom>
                Email sent!
              </Typography>
              <Typography color="text.secondary" sx={{ mb: 3 }}>
                If an account exists for <strong>{email}</strong>, you’ll receive a password reset
                email shortly.
              </Typography>
              <Stack direction="row" spacing={2}>
                <Button
                  component={Link}
                  href="/logins"
                  variant="contained"
                  sx={{ bgcolor: '#6A5BFF', '&:hover': { bgcolor: '#5A4BE0' } }}
                >
                  Back to Login
                </Button>
                <Button
                  component={Link}
                  href="/"
                  variant="outlined"
                  sx={{
                    borderColor: '#6A5BFF',
                    color: '#6A5BFF',
                    '&:hover': { borderColor: '#5A4BE0', bgcolor: 'rgba(106,91,255,0.06)' },
                  }}
                >
                  Go Home
                </Button>
              </Stack>
            </Box>
          ) : (
            <Box component="form" onSubmit={onSubmit}>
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
                sx={{ my: 1.5 }}
              />

              {error && (
                <Typography variant="body2" color="error" sx={{ mb: 1 }}>
                  {error}
                </Typography>
              )}

              <Button
                type="submit"
                variant="contained"
                fullWidth
                disabled={loading}
                sx={{
                  py: 1.2,
                  borderRadius: 2,
                  bgcolor: '#6A5BFF',
                  '&:hover': { bgcolor: '#5A4BE0' },
                }}
              >
                {loading ? 'Sending…' : 'Send Reset Link'}
              </Button>
              <Stack direction="row" spacing={2} justifyContent="center" sx={{ mt: 2 }}>
                <Typography variant="body2" color="text.secondary">
                  Remembered your password?{' '}
                  <Link href="/logins" style={{ color: '#6A5BFF', textDecoration: 'none' }}>
                    <strong>Login</strong>
                  </Link>
                </Typography>
              </Stack>
            </Box>
          )}
        </Box>
      </Box>
    </>
  );
}
