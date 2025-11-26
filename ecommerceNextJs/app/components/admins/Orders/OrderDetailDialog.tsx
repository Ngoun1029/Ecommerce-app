'use client';

import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Typography,
  Divider,
  Stack,
  Box,
  CircularProgress,
  Chip,
  Avatar,
  Tooltip,
} from '@mui/material';
import { useEffect, useState } from 'react';
import dayjs from 'dayjs';
import { orderDetail } from '@/services/admins/Orders';
import { OrdersDetail } from '@/types/admins/Orders';
import { OrderItemsDetailResponse } from '@/types/admins/OrderItems';

type OrderDetailDialogProps = {
  open: boolean;
  orderId: number;
  onClose: () => void;
};

export default function OrderDetailDialog({ open, orderId, onClose }: OrderDetailDialogProps) {
  const [order, setOrder] = useState<OrdersDetail | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (open && orderId) fetchOrder();
  }, [open, orderId]);

  const fetchOrder = async () => {
    try {
      setLoading(true);
      const res = await orderDetail(orderId);

      const normalizedOrder: OrdersDetail = {
        ...res.data,
        order_item: (res.data.order_item ?? []).map((item: OrderItemsDetailResponse) => ({
          ...item,
          attributes:
            typeof item.attributes === 'string' ? JSON.parse(item.attributes) : item.attributes,
        })),
      };

      setOrder(normalizedOrder);
    } catch (err) {
      console.error('Failed to load order detail:', err);
    } finally {
      setLoading(false);
    }
  };

  const statusColor = (status: string) => {
    switch (status) {
      case 'processing':
        return 'warning';
      case 'completed':
        return 'success';
      case 'cancelled':
        return 'error';
      default:
        return 'default';
    }
  };

  const getProductImage = (product: any): string | undefined => {
    if (!product?.image) return undefined;
    const values = Object.values(product.image) as string[];
    return values.length > 0 ? values[0] : undefined;
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="md"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: '20px',
          p: 2,
          backdropFilter: 'blur(14px)',
          background: 'rgba(255,255,255,0.9)',
        },
      }}
    >
      <DialogTitle sx={{ fontWeight: 700, textAlign: 'center', color: '#1e293b' }}>
        Order Details
      </DialogTitle>

      <Divider sx={{ mb: 2 }} />

      <DialogContent>
        {loading ? (
          <Stack alignItems="center" justifyContent="center" py={4}>
            <CircularProgress />
            <Typography variant="body2" mt={2} color="text.secondary">
              Loading order details...
            </Typography>
          </Stack>
        ) : order ? (
          <Stack spacing={3}>
            {/* 🧾 Order Info */}
            <InfoCard title="Order Information">
              <InfoRow label="Order ID" value={`#${order.id}`} />
              <InfoRow
                label="Status"
                value={
                  <Chip
                    label={order.status}
                    color={statusColor(order.status) as any}
                    size="small"
                    sx={{ fontWeight: 600, textTransform: 'capitalize' }}
                  />
                }
              />
              <InfoRow
                label="Payment Status"
                value={
                  <Chip
                    label={order.payment_status}
                    color={order.payment_status === 'paid' ? 'success' : 'default'}
                    size="small"
                    sx={{ fontWeight: 600, textTransform: 'capitalize' }}
                  />
                }
              />
              <InfoRow label="Payment Method" value={order.payment_method?.toUpperCase()} />
              <InfoRow
                label="Total Amount"
                value={<Typography color="primary">${order.total_amount}</Typography>}
              />
              <InfoRow
                label="Created At"
                value={dayjs(order.created_at).format('MMM D, YYYY HH:mm')}
              />
            </InfoCard>

            {/* 🏠 Shipping Address */}
            <InfoCard title="Shipping Address">
              {order.address ? (
                <Stack spacing={0.5}>
                  <Typography>
                    {order.address.address_line_1}, {order.address.address_line_2}
                  </Typography>
                  <Typography>
                    {order.address.city}, {order.address.stats}
                  </Typography>
                  <Typography>Postal Code: {order.address.postal_code}</Typography>
                  <Typography>Country Code: {order.address.country_code}</Typography>
                </Stack>
              ) : (
                <Typography color="text.secondary">No address found</Typography>
              )}
            </InfoCard>

            {/* 📦 Order Items */}
            <InfoCard title="Order Items">
              <Divider sx={{ mb: 2 }} />
              {order.order_item?.length > 0 ? (
                <Stack spacing={2}>
                  {order.order_item.map((item) => (
                    <Box
                      key={item.id}
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        p: 1.5,
                        borderRadius: 2,
                        backgroundColor: 'white',
                        boxShadow: '0 2px 4px rgba(0,0,0,0.03)',
                      }}
                    >
                      <Stack direction="row" spacing={2} alignItems="center" flex={1}>
                        <Tooltip title={item.product.name}>
                          <Avatar
                            src={getProductImage(item.product)}
                            variant="rounded"
                            sx={{ width: 64, height: 64 }}
                          />
                        </Tooltip>
                        <Box>
                          <Typography fontWeight={600}>{item.product.name}</Typography>
                          <Typography variant="body2" color="text.secondary">
                            Qty: {item.quantity} × ${item.price}
                          </Typography>

                          {/* ✅ Clean attributes UI */}
                          <Typography variant="body2" color="text.secondary">
                            Color: {item.attributes?.color?.join(', ') || '-'} | Size:{' '}
                            {item.attributes?.size?.join(', ') || '-'}
                          </Typography>
                        </Box>
                      </Stack>

                      <Typography fontWeight={700} color="primary">
                        ${item.sub_total}
                      </Typography>
                    </Box>
                  ))}
                </Stack>
              ) : (
                <Typography color="text.secondary">No items found</Typography>
              )}
            </InfoCard>
          </Stack>
        ) : (
          <Typography align="center" color="text.secondary">
            No order data found.
          </Typography>
        )}
      </DialogContent>

      <DialogActions sx={{ justifyContent: 'center', pb: 2 }}>
        <Button
          onClick={onClose}
          sx={{
            color: '#475569',
            fontWeight: 600,
            textTransform: 'none',
            borderRadius: '10px',
          }}
        >
          Close
        </Button>
      </DialogActions>
    </Dialog>
  );
}

function InfoRow({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <Stack direction="row" justifyContent="space-between" alignItems="center">
      <Typography variant="body2" color="text.secondary">
        {label}
      </Typography>
      <Box>
        {typeof value === 'string' ? <Typography fontWeight={600}>{value}</Typography> : value}
      </Box>
    </Stack>
  );
}

function InfoCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <Box
      sx={{
        p: 2,
        borderRadius: 2,
        backgroundColor: 'rgba(241,245,249,0.6)',
        boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
      }}
    >
      <Typography variant="h6" fontWeight={600} gutterBottom>
        {title}
      </Typography>
      {children}
    </Box>
  );
}
