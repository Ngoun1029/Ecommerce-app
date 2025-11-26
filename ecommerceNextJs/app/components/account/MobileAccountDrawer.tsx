"use client";

import React from 'react';
import Drawer from '@mui/material/Drawer';
import IconButton from '@mui/material/IconButton';
import MenuIcon from '@mui/icons-material/Menu';
import Box from '@mui/material/Box';
import useMediaQuery from '@mui/material/useMediaQuery';
import { useTheme } from '@mui/material/styles';
import AccountSidebarClient from '@/components/account/AccountSidebarClient';
import { listOrders } from '@/services/client/ordersClient';
import { listAddresses } from '@/services/client/addressClient';

export default function MobileAccountDrawer() {
  const [open, setOpen] = React.useState(false);
  const theme = useTheme();
  const isSmall = useMediaQuery(theme.breakpoints.down('md'));

  const [counts, setCounts] = React.useState({ orders: 0, wishlist: undefined, tickets: undefined, profileInfo: 0, addresses: 0, paymentMethods: undefined });

  React.useEffect(() => {
    let alive = true;
    async function load() {
      try {
        const [ordersRes, addresses] = await Promise.all([
          listOrders(1, 200).catch(() => ({ orders: [] })),
          listAddresses().catch(() => []),
        ]);
        if (!alive) return;
        const ordersCount = Array.isArray((ordersRes as any).orders) ? (ordersRes as any).orders.length : 0;
        const addressesCount = Array.isArray(addresses) ? addresses.length : 0;
        setCounts((c) => ({ ...c, orders: ordersCount, addresses: addressesCount }));
      } catch (err) {
        // ignore
      }
    }
    // load when drawer might be opened; also load on mount for snappy UX
    load();
    return () => {
      alive = false;
    };
  }, []);

  if (!isSmall) return null;

  return (
    <>
      <IconButton
        edge="start"
        color="inherit"
        aria-label="open account drawer"
        onClick={() => setOpen(true)}
        sx={{ display: { xs: 'inline-flex', md: 'none' }, mr: 1 }}
      >
        <MenuIcon />
      </IconButton>
      <Drawer
        open={open}
        onClose={() => setOpen(false)}
        ModalProps={{ keepMounted: true }}
        PaperProps={{ sx: { width: 280 } }}
      >
        <Box sx={{ width: 280, p: 2 }}>
          <AccountSidebarClient counts={counts} />
        </Box>
      </Drawer>
    </>
  );
}
