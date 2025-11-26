import React from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { AccountHeader } from '@/components/account';
import type { Product } from '@/types/Product';

export default async function WishListPage() {
  // TODO: Wire to real wishlist service when backend is ready
  const items: Product[] = [];
  return (
    <Box sx={{ maxWidth: 1100, mx: 'auto', px: 2, py: 4 }}>
      <AccountHeader
        title="My Wish List"
        crumbs={[{ label: 'Account', href: '/account' }, { label: 'Wish List' }]}
      />
      {items.length === 0 ? (
        <Typography color="text.secondary">Your wish list is empty.</Typography>
      ) : (
        <Typography>TODO: render wish list grid</Typography>
      )}
    </Box>
  );
}
