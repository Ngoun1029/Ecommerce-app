import React from 'react';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Paper from '@mui/material/Paper';
import Divider from '@mui/material/Divider';
import AccountBalanceWalletIcon from '@mui/icons-material/AccountBalanceWallet';
import { AccountHeader } from '@/components/account';
import ProfileHeaderCard from '@/components/account/ProfileHeaderCard';
import TopUpControlsClient from '@/components/account/TopUpControlsClient';
import TopUpHistoryTableClient from '@/components/account/TopUpHistoryTableClient';
import { getBuyerProfile } from '@/services/buyer';
import PaymentMethodsPage from '../payment-methods/page';

export default async function WalletPage() {
  const profile = await getBuyerProfile().catch(() => null);

  return (
    <Box sx={{my:2}}>
      <AccountHeader
        title="Wallet"
        description="View your wallet balance, top-up, and manage saved payment methods."
        crumbs={[{ label: 'Account', href: '/account' }, { label: 'Wallet' }]}
      />

      <Box sx={{ display: { xs: 'block' }}}>
        <ProfileHeaderCard
          name={profile?.user?.name}
          email={profile?.user?.email}
          avatarUrl={profile?.user?.image || profile?.user?.avatar_url}
          balance={profile?.buyer?.balance}
        />

        {/* Prominent balance card with quick actions */}
        <Paper sx={{ p: 2, my: 2, borderRadius: 3, boxShadow: 3 }}>
          <Stack
            direction={{ xs: 'column', md: 'row' }}
            spacing={2}
            alignItems="center"
            justifyContent="space-between"
          >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flex: 1, minWidth: 0 }}>
              <AccountBalanceWalletIcon color="primary" sx={{ fontSize: 40 }} />
              <Box>
                <Typography variant="overline" color="text.secondary">
                  Wallet balance
                </Typography>
                <Typography variant="h4" sx={{ fontWeight: 800, mt: 0.5, color: 'primary.main' }}>
                  ${profile.user.balance ?? '—'}
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                  Use this balance to pay for orders or top up when needed.
                </Typography>
              </Box>
            </Box>

            <Box sx={{ display: 'flex', justifyContent: { xs: 'flex-start', md: 'flex-end' } }}>
              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1}>
                <TopUpControlsClient initialProfile={profile} />
              </Stack>
            </Box>
          </Stack>
        </Paper>

        <Divider />

        {/* History */}
        <Box sx={{my:2}}>
          <TopUpHistoryTableClient />
        </Box>

        {/* Payment methods listing (server component) */}
        <Paper sx={{ p: 2, borderRadius: 3, boxShadow: 3, mt: 4 }}>
          <Typography variant="h6" sx={{ mb: 1 }}>
            Payment methods
          </Typography>
          <PaymentMethodsPage />
        </Paper>
      </Box>
    </Box>
  );
}

// client wrapper component lives in app/components/account/TopUpControlsClient.tsx
