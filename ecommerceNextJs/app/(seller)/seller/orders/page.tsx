import React from 'react';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';
import SellerOrderSearchWithSuggestions from '@/components/seller/SellerOrderSearchWithSuggestions';
import OrdersPageGraph from '@/components/seller/OrdersPageGraph';
import { getOrdersList } from '@/services/sellers/Orders';
import SellerOrdersInfiniteList from '@/components/seller/SellerOrdersInfiniteList';

// Minimal currency formatter (can be moved to a shared util later)
function formatCurrency(value: any) {
  const num = typeof value === 'number' ? value : Number(value);
  if (!isFinite(num)) return '—';
  return num.toLocaleString('en-US', { style: 'currency', currency: 'USD' });
}


export default async function SellerOrdersPage({ searchParams }: { searchParams?: any }) {
  // Unwrap searchParams if it's a promise (Next may pass a promise in some cases)
  const unwrappedParams =
    typeof (searchParams as any)?.then === 'function' ? await (searchParams as any) : searchParams || {};
  const page = Math.max(1, Number(unwrappedParams?.page || 1));
  const perPage = Math.max(1, Number(unwrappedParams?.per_page || 15));
  const search = typeof unwrappedParams?.search === 'string' ? unwrappedParams.search : '';

  // Use canonical order-items list function for the table
  const list = await getOrdersList(page, perPage);
  const orderItems: Array<Record<string, any>> = Array.isArray(list?.data) ? (list.data as any[]) : [];
  const metadata = (list as any)?.metadata || {};

  return (
    <Box>
      <Typography variant="h5" fontWeight={800} sx={{ mb: 2 }}>
        Orders
      </Typography>
      <Box sx={{ mb: 2 }}>
        <SellerOrderSearchWithSuggestions />
      </Box>

      <Box sx={{ mb: 2 }}>
        <OrdersPageGraph />
      </Box>

      <Box sx={{ mt: 2 }}>
        <SellerOrdersInfiniteList
          initialItems={orderItems}
          initialPage={page}
          perPage={perPage}
          initialMetadata={metadata}
        />
      </Box>
    </Box>
  );
}
