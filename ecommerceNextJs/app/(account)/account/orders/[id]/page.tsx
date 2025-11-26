import React from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Paper from '@mui/material/Paper';
import Divider from '@mui/material/Divider';
import Button from '@mui/material/Button';
import { AccountHeader } from '@/components/account';
import { getBuyerOrderDetail, cancelBuyerOrder } from '@/services/buyer';

export default async function OrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const order = await getBuyerOrderDetail(id);

  const canCancel = order && ['pending'].includes(order.status);

  async function onCancel() {
    'use server';
    await cancelBuyerOrder(id);
  }

  return (
    <Box sx={{ maxWidth: 1100, mx: 'auto', px: 2, py: 4 }}>
      <AccountHeader
        title={`Order ${order?.code || id}`}
        crumbs={[
          { label: 'Account', href: '/account' },
          { label: 'Orders', href: '/account/orders' },
          { label: String(order?.code || id) },
        ]}
        action={
          canCancel ? (
            <form action={onCancel}>
              <Button type="submit" variant="outlined" color="warning">
                Cancel Order
              </Button>
            </form>
          ) : undefined
        }
      />

      {!order ? (
        <Typography color="text.secondary">Order not found.</Typography>
      ) : (
        <Box
          sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1.2fr 0.8fr' }, gap: 3 }}
        >
          <Paper sx={{ p: 2 }}>
            <Typography variant="h6" fontWeight={700} gutterBottom>
              Items
            </Typography>
            <Divider sx={{ mb: 2 }} />
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
              {order.items?.map((it: any, idx: number) => (
                <Box
                  key={idx}
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 2,
                  }}
                >
                  <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                    <Typography fontWeight={600}>
                      {it.product?.name || `Item ${idx + 1}`}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Qty: {it.quantity}
                    </Typography>
                  </Box>
                  <Typography>${(it.price * it.quantity).toFixed(2)}</Typography>
                </Box>
              ))}
            </Box>
            <Divider sx={{ my: 2 }} />
            <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
              <Typography fontWeight={700}>Total</Typography>
              <Typography fontWeight={700}>${order.total?.toFixed(2)}</Typography>
            </Box>
          </Paper>

          <Paper sx={{ p: 2 }}>
            <Typography variant="h6" fontWeight={700} gutterBottom>
              Summary
            </Typography>
            <Divider sx={{ mb: 2 }} />
            <Typography>Status: {order.status}</Typography>
            <Typography>Placed: {new Date(order.created_at).toLocaleString()}</Typography>
            <Divider sx={{ my: 2 }} />
            <Typography variant="h6" fontWeight={700} gutterBottom>
              Shipping Address
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {[order.shipping_address?.line1, order.shipping_address?.line2]
                .filter(Boolean)
                .join(', ')}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {[
                order.shipping_address?.city,
                order.shipping_address?.state,
                order.shipping_address?.postal_code,
              ]
                .filter(Boolean)
                .join(', ')}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {order.shipping_address?.country}
            </Typography>
          </Paper>
        </Box>
      )}
    </Box>
  );
}
