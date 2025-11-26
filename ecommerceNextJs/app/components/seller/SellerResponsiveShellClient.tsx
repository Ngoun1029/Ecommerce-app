"use client";
import React from 'react';
import Box from '@mui/material/Box';
import IconButton from '@mui/material/IconButton';
import MenuIcon from '@mui/icons-material/Menu';
import Drawer from '@mui/material/Drawer';
import Typography from '@mui/material/Typography';
import { SellerSidebar } from '@/components/seller';

export default function SellerResponsiveShell({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = React.useState(false);
  const toggle = (val: boolean) => () => setOpen(val);

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh' }}>
      {/* Static sidebar on md+ */}
      <Box sx={{ display: { xs: 'none', md: 'block'} }}>
        <SellerSidebar />
      </Box>

      {/* Mobile/Tablet top bar */}
      <Box
        sx={{
          display: { xs: 'flex', md: 'none' },
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          zIndex: 1100,
          bgcolor: '#EBE8E6',
          borderBottom: '1px solid rgba(0,0,0,0.08)',
          alignItems: 'center',
          px: 1,
          height: 56,
        }}
      >
        <IconButton aria-label="Open menu" onClick={toggle(true)}>
          <MenuIcon />
        </IconButton>
        <Typography variant="h6" sx={{ fontWeight: 800, letterSpacing: 1, ml: 1 }}>
          Seller
        </Typography>
      </Box>

      <Drawer
        anchor="left"
        open={open}
        onClose={toggle(false)}
        ModalProps={{ keepMounted: true }}
        sx={{ display: { xs: 'block', md: 'none' } }}
      >
        <Box sx={{ width: 260, p: 1 }} role="navigation" aria-label="Seller navigation">
          <SellerSidebar />
        </Box>
      </Drawer>

      {/* Content area (add top padding on mobile to clear fixed bar) */}
      <Box sx={{ flexGrow: 1, p: { xs: 2, md: 3 }, pt: { xs: 8, md: 3 }, minWidth: 0 }}>{children}</Box>
    </Box>
  );
}
