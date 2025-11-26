'use client';
import React, { useState, useRef } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  AppBar,
  Toolbar,
  Typography,
  Button,
  IconButton,
  Menu,
  MenuItem,
  Drawer,
  Avatar,
  Stack,
  Tooltip,
  Box,
} from '@mui/material';
import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';

import SearchBar from '@/components/common/SearchBar';
import { logout } from '@/services/client/authClient';
import { useMe } from '@/hooks/useMe';
import ImageWithFallback from '@/components/common/ImageWithFallback';

const CartDrawer = dynamic(() => import('@/components/cart/CartDrawer'), {
  ssr: false,
  loading: () => null,
});

export default function HeaderClient({
  showCart = true,
  showAccount = true,
  variant = 'default',
  initialUser,
}: any) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [userAnchor, setUserAnchor] = useState<null | HTMLElement>(null);
  const { user } = useMe();
  const router = useRouter();
  const theme = useTheme();
  const isMdUp = useMediaQuery(theme.breakpoints.up('md'));

  const bootstrapUser = (user as any) || (initialUser as any) || null;
  const accountButtonRef = useRef<HTMLButtonElement | null>(null);

  const navigationLinks = [
    { label: 'Home', href: '/' },
    { label: 'Products', href: '/products' },
    { label: 'Contact', href: '/contact' },
    { label: 'About', href: '/about' },
  ];

  const handleUserOpen = (e: React.MouseEvent<HTMLElement>) => setUserAnchor(e.currentTarget);
  const handleUserClose = () => setUserAnchor(null);

  const canShowCart = showCart && Boolean(bootstrapUser);
  const avatarSrc = (bootstrapUser as any)?.image || (bootstrapUser as any)?.avatar_url;

  return (
    <Box>
      <AppBar
        position="static"
        sx={{
          bgcolor: '#fff',
          borderBottom: '1px solid rgba(0,0,0,0.08)',
          color: '#111',
          boxShadow: 'none',
        }}
      >
        <Toolbar
          sx={{ px: { xs: 1, sm: 2, md: 4 }, display: 'flex', justifyContent: 'space-between' }}
        >
          {/* Logo */}
          <Typography
            variant="h6"
            component={Link}
            href="/"
            sx={{ fontWeight: 700, color: 'primary.main', textDecoration: 'none' }}
          >
            Exclusive
          </Typography>

          {/* Desktop nav */}
          {isMdUp && (
            <Stack direction="row" spacing={2} sx={{ ml: 4 }}>
              {navigationLinks.map((link) => (
                <Button
                  key={link.href}
                  component={Link}
                  href={link.href}
                  color="inherit"
                  sx={{ textTransform: 'none', fontWeight: 500 }}
                >
                  {link.label}
                </Button>
              ))}
            </Stack>
          )}

          {/* Search + actions */}
          <Stack
            direction="row"
            spacing={1}
            sx={{ flexGrow: 1, ml: 2, alignItems: 'center', minWidth: 0 }}
          >
            <Box sx={{ flexGrow: 1 }}>
              <SearchBar
                placeholder="Search products..."
                onSearch={(q) => router.push(`/products${q ? `?search=${encodeURIComponent(q)}` : ''}`)}
              />
            </Box>

            {canShowCart && isMdUp && <CartDrawer />}

            {/* Desktop account */}
            {showAccount &&
              isMdUp &&
              (bootstrapUser ? (
                <Button ref={accountButtonRef} onClick={handleUserOpen} sx={{ ml: 1, p: 0 }}>
                  <Tooltip
                    title={(bootstrapUser as any).name || (bootstrapUser as any).email || 'Account'}
                  >
                    <Avatar sx={{ width: 32, height: 32 }}>
                      {avatarSrc ? (
                        <ImageWithFallback
                          src={avatarSrc}
                          alt="Account"
                          style={{ width: '100%', height: '100%', borderRadius: '50%' }}
                        />
                      ) : (
                        'U'
                      )}
                    </Avatar>
                  </Tooltip>
                </Button>
              ) : (
                <Stack direction="row" spacing={1} sx={{ display: { xs: 'none', md: 'flex' } }}>
                  <Button component={Link} href="/logins" color="inherit">
                    Login
                  </Button>
                    <Button component={Link} href="/signup" variant="contained" color="primary">
                    Register
                  </Button>
                </Stack>
              ))}
          </Stack>

          {/* Mobile menu button */}
          {!isMdUp && (
            <IconButton onClick={() => setMobileOpen(true)} sx={{ ml: 1 }}>
              <Typography variant="button">Menu</Typography>
            </IconButton>
          )}
        </Toolbar>
      </AppBar>

      {/* User menu */}
      {bootstrapUser && (
        <Menu anchorEl={userAnchor} open={Boolean(userAnchor)} onClose={handleUserClose}>
          <MenuItem component={Link} href="/account/profile" onClick={handleUserClose}>
            My Profile
          </MenuItem>
          <MenuItem component={Link} href="/account/orders" onClick={handleUserClose}>
            My Orders
          </MenuItem>
          <MenuItem
            onClick={async () => {
              await logout();
              router.replace('/logins');
              handleUserClose();
            }}
          >
            Logout
          </MenuItem>
        </Menu>
      )}

      {/* --------------------- MOBILE DRAWER --------------------- */}
      <Drawer
        anchor="right"
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}
        ModalProps={{ keepMounted: true }}
      >
        <Box sx={{ width: 280, p: 2 }}>
          <Stack spacing={2}>

            {/* ⭐ UPDATED HEADER: AVATAR + CART IN SAME ROW */}
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                mb: 1,
              }}
            >
              {bootstrapUser ? (
                <Avatar src={avatarSrc} sx={{ width: 56, height: 56 }} />
              ) : (
                <Stack direction="row" spacing={1}>
                  <Button component={Link} href="/logins">Login</Button>
                  <Button component={Link} href="/signup" variant="contained">Register</Button>
                </Stack>
              )}

              {canShowCart && (
                <Box>
                  <CartDrawer />
                </Box>
              )}
            </Box>

            {/* Search inside drawer */}
            <SearchBar
              placeholder="Search products..."
              onSearch={(q) => {
                router.push(`/products${q ? `?search=${encodeURIComponent(q)}` : ''}`);
                setMobileOpen(false);
              }}
            />

            {/* Navigation links */}
            <Stack spacing={1}>
              {navigationLinks.map((link) => (
                <Button
                  key={link.href}
                  component={Link}
                  href={link.href}
                  fullWidth
                  onClick={() => setMobileOpen(false)}
                  sx={{ justifyContent: 'flex-start' }}
                >
                  {link.label}
                </Button>
              ))}
            </Stack>

          </Stack>
        </Box>
      </Drawer>
    </Box>
  );
}
