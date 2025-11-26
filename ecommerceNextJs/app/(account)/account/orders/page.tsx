import React from 'react';
import Box from '@mui/material/Box';
import { AccountHeader, OrdersTable } from '@/components/account';
import { getBuyerOrders } from '@/services/buyer';

export default async function AccountOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const sp = await searchParams;
  const page = Math.max(1, Number(sp?.page ?? 1));
  const { orders } = await getBuyerOrders(page, 16);
  return (
    <Box sx={{ my: 2 }}>
      <AccountHeader
        title="My Orders"
        crumbs={[{ label: 'Account', href: '/account' }, { label: 'Orders' }]}
      />
      <OrdersTable orders={orders} />
    </Box>
  );
}
