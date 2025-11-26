 'use client';

import { useState } from 'react';
import { login } from '@/services/client/authClient';
import {
  Box,
  TextField,
  Button,
  Typography,
  Checkbox,
  FormControlLabel,
  Link,
  IconButton,
  InputAdornment,
} from '@mui/material';
import { Visibility, VisibilityOff } from '@mui/icons-material';
import NextLink from 'next/link';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async (e: { preventDefault: () => void }) => {
    e.preventDefault();
    try {
  const data = await login({ email, password, remember: rememberMe, role: 'admin' });
      if (data && data.status === 'success') {
        window.location.href = data.redirect || '/admins/dashboards/overviews';
      }
    } catch (err: any) {
      return [];
    }
  };

  return (
    <>
      <Typography variant="h3" fontWeight={600} gutterBottom>
        Admin Panel
      </Typography>
      <Typography variant="body1" color="text.secondary" sx={{ mb: 5 }}>
        Enter your email and password to access your account.
      </Typography>

      <Box component="form" onSubmit={handleSubmit}>
        {/* Email Field */}
        <Box sx={{ mb: 3 }}>
          <Typography variant="body2" fontWeight={500} sx={{ mb: 1 }}>
            Email
          </Typography>
          <TextField
            fullWidth
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            variant="outlined"
            placeholder="Enter your email"
            sx={{
              '& .MuiOutlinedInput-root': {
                borderRadius: '8px',
              },
            }}
          />
        </Box>

        {/* Password Field */}
        <Box sx={{ mb: 3 }}>
          <Typography variant="body2" fontWeight={500} sx={{ mb: 1 }}>
            Password
          </Typography>
          <TextField
            fullWidth
            type={showPassword ? 'text' : 'password'}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            variant="outlined"
            placeholder="Enter your password"
            InputProps={{
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton onClick={() => setShowPassword(!showPassword)} edge="end">
                    {showPassword ? <VisibilityOff /> : <Visibility />}
                  </IconButton>
                </InputAdornment>
              ),
            }}
            sx={{
              '& .MuiOutlinedInput-root': {
                borderRadius: '8px',
              },
            }}
          />
        </Box>

        {/* Remember Me & Forgot Password */}
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
          <FormControlLabel
            control={
              <Checkbox checked={rememberMe} onChange={(e) => setRememberMe(e.target.checked)} />
            }
            label={<Typography variant="body2">Remember Me</Typography>}
          />
        </Box>

        {/* Login Button */}
        <Button
          type="submit"
          fullWidth
          variant="contained"
          size="large"
          sx={{
            mb: 3,
            py: 1.5,
            textTransform: 'none',
            fontSize: '16px',
            fontWeight: 600,
            borderRadius: '8px',
            background: '#4F46E5',
            '&:hover': {
              background: '#4338CA',
            },
          }}
        >
          Log In
        </Button>

        <Typography variant="body2" align="center" sx={{ mt: 2 }}>
          <Link
            component={NextLink}
            href="/logins"
            underline="none"
            sx={{ color: '#4F46E5', fontWeight: 600 }}
          >
            View all login options
          </Link>
        </Typography>
      </Box>
    </>
  );
}
