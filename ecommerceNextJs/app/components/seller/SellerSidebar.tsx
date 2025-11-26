"use client";
import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useMe } from '@/hooks/useMe';
import Link from 'next/link';
import {
  Box,
  List,
  ListItem,
  ListItemButton,
  ListItemText,
  ListItemIcon,
  Typography,
} from '@mui/material';
import {
  SpaceDashboard as DashboardIcon,
  Inventory2 as InventoryIcon,
  AddCircleOutline as AddIcon,
  LocalShipping as LocalShippingIcon,
  Insights as InsightsIcon,
  Logout as LogoutIcon,
} from '@mui/icons-material';
import ProductAddDialog from '@/components/seller/ProductAddDialog';
import { logout } from '@/services/client/authClient';

const menu = [
  { label: 'Dashboard', href: '/seller', icon: <DashboardIcon /> },
  { label: 'Products', href: '/seller/products', icon: <InventoryIcon /> },
  { label: 'Add New Product', href: '/seller/ProductAddDialog', icon: <AddIcon /> },
  { label: 'Orders', href: '/seller/orders', icon: <LocalShippingIcon /> },
];

export default function SellerSidebar() {
  const { user, seller } = useMe();
  const router = useRouter();
  const [openAddDialog, setOpenAddDialog] = useState(false);
  const sellerId =
    (seller && (seller.id ?? seller.seller_id)) ??
    (user && ((user as any).seller_id ?? (user as any).id)) ??
    null;

  return (
    <Box
      sx={{
        width: 240,
        height: '90vh',
        p: 2,
        background: 'linear-gradient(120deg, #f8fafc 60%, #a5b4fc 100%)',
        borderRadius: 6,
        // Stick to viewport on medium+ screens so sidebar isn't lost when scrolling
        position: { xs: 'static', md: 'sticky' },
        top: {md: 10 },
        alignSelf: 'flex-start',
        boxShadow: '0 4px 24px 0 rgba(99,102,241,0.06)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'stretch',
        // avoid forcing the sidebar to full viewport height which can create
        // large gaps and misalignment with the content area; sticky positioning
        // already keeps the sidebar visible on scroll for md+ screens.
        minHeight: 'auto',
        mt: 2,
      }}
    >
      <Typography variant="h6" fontWeight={900} sx={{ mb: 2, color: '#6366f1', letterSpacing: 1 }}>
        Seller Panel
      </Typography>
      <List sx={{ flex: 1 }}>
        {menu.map((i) => {
          // Replace the Add New Product link with a button that opens the dialog
          if (i.href === '/seller/ProductAddDialog') {
            return (
              <ListItem key={i.href} disablePadding sx={{ mb: 0.5 }}>
                <ListItemButton
                  onClick={() => setOpenAddDialog(true)}
                  sx={{
                    borderRadius: 2,
                    mx: 0.5,
                    color: '#23234a',
                    fontWeight: 600,
                    '&:hover': {
                      bgcolor: 'rgba(99,102,241,0.12)',
                      color: '#6366f1',
                    },
                  }}
                >
                  {i.icon ? (
                    <ListItemIcon sx={{ color: 'inherit', minWidth: 36 }}>{i.icon}</ListItemIcon>
                  ) : null}
                  <ListItemText primary={i.label} />
                </ListItemButton>
              </ListItem>
            );
          }

          return (
            <ListItem key={i.href} disablePadding sx={{ mb: 0.5 }}>
              <ListItemButton
                component={Link}
                href={i.href}
                sx={{
                  borderRadius: 2,
                  mx: 0.5,
                  color: '#23234a',
                  fontWeight: 600,
                  '&:hover': {
                    bgcolor: 'rgba(99,102,241,0.12)',
                    color: '#6366f1',
                  },
                }}
              >
                {i.icon ? (
                  <ListItemIcon sx={{ color: 'inherit', minWidth: 36 }}>{i.icon}</ListItemIcon>
                ) : null}
                <ListItemText primary={i.label} />
              </ListItemButton>
            </ListItem>
          );
        })}
      </List>

      {/* Footer actions */}
      <Box sx={{ mt: 'auto' }}>
        <List>
          <ListItem disablePadding>
            <ListItemButton
              onClick={async () => {
                try {
                  await logout();
                } catch {}
                try {
                  // Tell client caches to clear user
                  if (typeof window !== 'undefined') {
                    window.dispatchEvent(new CustomEvent('me-refreshed', { detail: { user: null } }));
                  }
                } catch {}
                // Redirect to seller login, preserve current path as redirect
                const redirect = typeof window !== 'undefined' ? window.location.pathname + window.location.search : '/seller';
                router.push(`/logins/seller?redirect=${encodeURIComponent(redirect)}`);
              }}
              sx={{
                borderRadius: 2,
                mx: 0.5,
                color: '#23234a',
                fontWeight: 600,
                '&:hover': {
                  bgcolor: 'rgba(239,68,68,0.08)',
                  color: '#EF4444',
                },
              }}
            >
              <ListItemIcon sx={{ color: 'inherit', minWidth: 36 }}>
                <LogoutIcon />
              </ListItemIcon>
              <ListItemText primary="Logout" />
            </ListItemButton>
          </ListItem>
        </List>
      </Box>

      <ProductAddDialog
        open={openAddDialog}
        onClose={() => setOpenAddDialog(false)}
        onSuccess={() => {
          // Close dialog on success; consider adding a refresh callback here later
          setOpenAddDialog(false);
        }}
      />
    </Box>
  );
}
