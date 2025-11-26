import React from 'react';
import Link from 'next/link';
import { AppContainer } from '@/components/common';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Card from '@mui/material/Card';
import CardActionArea from '@mui/material/CardActionArea';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import StorefrontIcon from '@mui/icons-material/Storefront';
import ShoppingBagIcon from '@mui/icons-material/ShoppingBag';

export default function LoginLandingPage() {
  return (
    <>
      <AppContainer>
        <Box sx={{ py: 6 }}>
        <Box sx={{ minHeight: '60vh', display: 'grid', placeItems: 'center', p: 4 }}>
          <Box sx={{ width: '100%', maxWidth: 720 }}>
            <Typography variant="h3" fontWeight={800} align="center" sx={{ mb: 1 }}>
              Choose login type
            </Typography>
            <Typography align="center" color="text.secondary" sx={{ mb: 4 }}>
              Select your role to continue.
            </Typography>

            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={3} justifyContent="center">
              {/* Buyer */}
              <Card sx={{ flex: 1, borderRadius: 3 }}>
                <CardActionArea
                  component={Link}
                  href="/logins/buyer"
                  sx={{ p: 4, display: 'grid', placeItems: 'center' }}
                >
                  <ShoppingBagIcon sx={{ fontSize: 64, color: '#6A5BFF', mb: 1 }} />
                  <Typography variant="h5" fontWeight={800}>
                    User
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Shop and manage your orders
                  </Typography>
                </CardActionArea>
              </Card>

              {/* Seller */}
              <Card sx={{ flex: 1, borderRadius: 3 }}>
                <CardActionArea
                  component={Link}
                  href="/logins/seller"
                  sx={{ p: 4, display: 'grid', placeItems: 'center' }}
                >
                  <StorefrontIcon sx={{ fontSize: 64, color: '#0EA5E9', mb: 1 }} />
                  <Typography variant="h5" fontWeight={800}>
                    Vendor
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Access your vendor dashboard
                  </Typography>
                </CardActionArea>
              </Card>
            </Stack>

            {/* Admin login intentionally omitted from landing; use dedicated URL */}
            <Box sx={{ mt: 4, textAlign: 'center' }}>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                Don't have an account?
              </Typography>
              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} justifyContent="center">
                <Button component={Link} href="/signup" variant="outlined" sx={{ textTransform: 'none' }}>
                  Sign up
                </Button>
              </Stack>
            </Box>
          </Box>
        </Box>
        </Box>
      </AppContainer>
    </>
  );
}
