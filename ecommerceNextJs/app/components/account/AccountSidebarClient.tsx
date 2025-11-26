'use client';
import React from 'react';
import Box from '@mui/material/Box';
import List from '@mui/material/List';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemText from '@mui/material/ListItemText';
import Typography from '@mui/material/Typography';
import Divider from '@mui/material/Divider';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import Avatar from '@mui/material/Avatar';
import Stack from '@mui/material/Stack';
import Chip from '@mui/material/Chip';
import { useMe } from '@/hooks/useMe';
import RequestAsSeller from '../buyer/RequestAsSeller';

export type SidebarCounts = {
  orders?: number;
  wishlist?: number;
  tickets?: number;
  profileInfo?: number;
  addresses?: number;
  paymentMethods?: number;
};

export default function AccountSidebarClient({
  user: initialUser,
  counts,
}: {
  user?: { name?: string; email?: string; avatar_url?: string };
  counts: SidebarCounts;
}) {
  const { user } = useMe();
  const displayUser = user || initialUser;
  const pathname = usePathname();

  const dashboard = [{ label: 'Orders', href: '/account/orders', count: counts.orders }];
  const settings = [
    { label: 'Profile Info', href: '/account/profile', count: counts.profileInfo },
    { label: 'Addresses', href: '/account/addresses', count: counts.addresses },
    { label: 'Wallet', href: '/account/wallet', count: counts.paymentMethods },
    { label: 'Request As Seller', component: <RequestAsSeller /> },
  ];

  const renderList = (
    items: { label: string; href?: string; count?: number; component?: React.ReactNode }[],
  ) => (
    <List>
      {items.map((it, idx) => {
        const selected = it.href ? pathname?.startsWith(it.href) : false;
        const key = it.href ?? `item-${idx}`; // fallback key if href missing

        if (it.component) {
          return <Box key={key}>{it.component}</Box>;
        }

        if (!it.href) return null;

        return (
          <ListItemButton
            key={key}
            component={Link}
            href={it.href}
            selected={selected}
            sx={{
              borderRadius: 2,
              display: 'flex',
              justifyContent: 'space-between',
              mb: 0.5,
              px: 2,
              py: 1,
              '&.Mui-selected': {
                bgcolor: 'primary.main',
                color: 'primary.contrastText',
              },
              '&:hover': {
                bgcolor: selected ? 'primary.main' : 'action.hover',
              },
              transition: '0.2s all ease',
            }}
          >
            <ListItemText
              primary={it.label}
              primaryTypographyProps={{
                fontWeight: 600,
                fontSize: 14,
              }}
            />
            {typeof it.count === 'number' && (
              <Chip
                label={String(it.count).padStart(2, '0')}
                size="small"
                color={selected ? 'default' : 'primary'}
                sx={{
                  bgcolor: selected ? 'rgba(255,255,255,0.2)' : undefined,
                  fontWeight: 700,
                  minWidth: 28,
                  textAlign: 'center',
                }}
              />
            )}
          </ListItemButton>
        );
      })}
    </List>
  );

  return (
    <Box
      sx={{
        position: 'sticky',
        top: 84,
        p: 2,
        bgcolor: 'background.paper',
        borderRadius: 3,
        boxShadow: 1,
      }}
    >
      <Stack direction="row" spacing={2} alignItems="center" sx={{ mb: 2 }}>
        <Avatar
          src={displayUser?.avatar_url}
          alt={displayUser?.name || displayUser?.email || 'User'}
          sx={{ width: 56, height: 56 }}
        />
        <Box>
          <Typography variant="subtitle1" fontWeight={700}>
            {displayUser?.name || 'My Account'}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            {displayUser?.email || 'Welcome back'}
          </Typography>
        </Box>
      </Stack>

      <Divider sx={{ mb: 1 }} />

      <Typography variant="overline" color="text.secondary" sx={{ mb: 1 }}>
        Dashboard
      </Typography>
      {renderList(
        dashboard.filter((it) => typeof it.count === 'number' || it.label !== 'Support Tickets'),
      )}

      <Divider sx={{ my: 2 }} />

      <Typography variant="overline" color="text.secondary" sx={{ mb: 1 }}>
        Account Settings
      </Typography>
      {renderList(settings)}
    </Box>
  );
}
