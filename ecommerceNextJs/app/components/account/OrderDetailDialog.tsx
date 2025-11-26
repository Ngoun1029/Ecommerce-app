'use client';
import React, { useEffect, useMemo, useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Box,
  Typography,
  Chip,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Divider,
  CircularProgress,
  Avatar,
  Stack,
  Paper,
} from '@mui/material';
import { normalizeImageUrl } from '@/lib/media';
import { Order } from '@/types/Order';

function normalizeOrder(raw: any): Order | null {
  if (!raw) return null;
  const root = raw.order ?? raw.data ?? raw;
  if (!root) return null;
  const items = root.order_items ?? root.order_item ?? [];
  return {
    id: root.id,
    buyer_id: root.buyer_id,
    status: root.status ?? String(root.state ?? ''),
    total_amount: root.total_amount ?? root.total ?? 0,
    shipping_address_id: root.shipping_address_id ?? root.address_id ?? 0,
    payment_status: root.payment_status ?? root.payment?.status ?? 'unknown',
    payment_method: root.payment_method,
    created_at: root.created_at ?? root.created ?? '',
    updated_at: root.updated_at ?? root.updated ?? '',
    order_items: Array.isArray(items) ? items : [],
  } as Order;
}

type Props = {
  open: boolean;
  orderId?: number | string | null;
  onClose: () => void;
};

export default function OrderDetailDialog({ open, orderId, onClose }: Props) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [order, setOrder] = useState<Order | null>(null);
  const [shipping, setShipping] = useState<any | null>(null);

  useEffect(() => {
    let ignore = false;
    async function load() {
      if (!open || !orderId) return;
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(`/api/account/orders/${orderId}`, {
          headers: { Accept: 'application/json' },
          credentials: 'same-origin',
          cache: 'no-store',
        });
        const json = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(json?.error || json?.message || `Failed to load order`);
        const normalized = normalizeOrder(json);
        if (!ignore) setOrder(normalized ?? json);
      } catch (e) {
        if (!ignore) setError(e instanceof Error ? e.message : String(e));
      } finally {
        if (!ignore) setLoading(false);
      }
    }
    load();
    return () => {
      ignore = true;
    };
  }, [open, orderId]);

  const items: any[] = Array.isArray(order?.order_items) ? order.order_items : [];

  const summary = useMemo(() => {
    let subtotal = 0;
    let itemCount = 0;
    for (const it of items) {
      const qty = Number(it?.quantity ?? 0);
      const priceNum = Number(it?.price ?? 0);
      subtotal += priceNum * qty;
      itemCount += qty;
    }
    const total = Number(order?.total_amount ?? subtotal);
    return { subtotal, total, itemCount };
  }, [items, order?.total_amount]);

  useEffect(() => {
    let ignore = false;
    async function loadAddress() {
      if (!open || !order?.shipping_address_id) return;
      try {
        const res = await fetch(`/api/account/addresses/${order.shipping_address_id}`, {
          headers: { Accept: 'application/json' },
          credentials: 'same-origin',
          cache: 'no-store',
        });
        const json = await res.json().catch(() => ({}));
        if (!ignore) setShipping(json?.address ?? null);
      } catch {
        if (!ignore) setShipping(null);
      }
    }
    loadAddress();
    return () => {
      ignore = true;
    };
  }, [open, order?.shipping_address_id]);

  const statusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'paid':
        return 'success';
      case 'pending':
        return 'warning';
      case 'canceled':
        return 'error';
      default:
        return 'default';
    }
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth="lg"
      PaperProps={{
        sx: {
          borderRadius: 3,
          m: { xs: 1, sm: 2 },
          width: '100%',
          
        },
      }}
    >
      <DialogTitle
        sx={{
          px: { xs: 2, sm: 3 },
          py: { xs: 1.5, sm: 2 },
          fontSize: { xs: '1.1rem', sm: '1.25rem' },
        }}
      >
        Order #{orderId}{' '}
        {order?.status && (
          <Chip
            label={order.status}
            color={statusColor(order.status)}
            size="small"
            sx={{ ml: 1 }}
          />
        )}
      </DialogTitle>

      <DialogContent
        dividers
        sx={{
          px: { xs: 1.5, sm: 3 },
          py: { xs: 2, sm: 3 },
        }}
      >
        {loading ? (
          <Box display="flex" justifyContent="center" py={6}>
            <CircularProgress />
          </Box>
        ) : error ? (
          <Typography color="error">{error}</Typography>
        ) : !order ? (
          <Typography color="text.secondary">No details available.</Typography>
        ) : (
          <Stack spacing={{ xs: 2, sm: 3 }}>
            {/* Items Table */}
            <Box

              sx={{
                p: { xs: 1.5, sm: 2 },
                borderRadius: 2,
                boxShadow: 1,
                overflow: 'hidden',
              }}
            >
              <Typography variant="h6" gutterBottom sx={{ fontSize: { xs: '1rem', sm: '1.2rem' } }}>
                Items ({items.length})
              </Typography>

              {/* Scrollable on mobile */}
              <Box sx={{ overflowX: 'auto' }}>
                <Table size="small" sx={{ minWidth: 600 }}>
                  <TableHead>
                    <TableRow>
                      <TableCell>Product</TableCell>
                      <TableCell>Seller</TableCell>
                      <TableCell align="right">Qty</TableCell>
                      <TableCell align="right">Price</TableCell>
                      <TableCell align="right">Subtotal</TableCell>
                    </TableRow>
                  </TableHead>

                  <TableBody>
                    {items.map((it) => {
                      const price = Number(it.price ?? 0);
                      const qty = Number(it.quantity ?? 0);
                      const prod = it.product ?? {};
                      const title = prod.name || prod.title || `#${it.product_id}`;

                      let imgSrc = '/image/iphone14.jpg';
                      if (typeof prod.image === 'string') imgSrc = prod.image;
                      else if (Array.isArray(prod.image)) imgSrc = prod.image[0] ?? imgSrc;

                      const image = normalizeImageUrl(imgSrc);

                      const color = Array.isArray(it?.attributes?.color)
                        ? it.attributes.color.join(', ')
                        : undefined;
                      const size = Array.isArray(it?.attributes?.size)
                        ? it.attributes.size.join(', ')
                        : undefined;

                      const sellerName =
                        it?.seller?.user?.full_name ||
                        it?.seller?.name ||
                        `Seller ${it.seller_id ?? '—'}`;

                      return (
                        <TableRow
                          key={it.id ?? `${it.product_id}-${it.seller_id}`}
                          sx={{ '&:hover': { bgcolor: 'action.hover' } }}
                        >
                          <TableCell>
                            <Stack direction="row" spacing={2} alignItems="center">
                              <Avatar
                                variant="rounded"
                                src={image}
                                sx={{
                                  width: { xs: 48, sm: 56 },
                                  height: { xs: 48, sm: 56 },
                                  flexShrink: 0,
                                }}
                              />
                              <Box>
                                <Typography
                                  fontWeight={700}
                                  fontSize={{ xs: '0.85rem', sm: '0.95rem' }}
                                >
                                  {title}
                                </Typography>

                                {(color || size) && (
                                  <Typography
                                    variant="caption"
                                    color="text.secondary"
                                    sx={{ fontSize: { xs: '0.7rem', sm: '0.75rem' } }}
                                  >
                                    {color ? `Color: ${color}` : ''}
                                    {color && size ? ' · ' : ''}
                                    {size ? `Size: ${size}` : ''}
                                  </Typography>
                                )}
                              </Box>
                            </Stack>
                          </TableCell>

                          <TableCell sx={{ fontSize: { xs: '0.8rem', sm: '0.9rem' } }}>
                            {sellerName}
                          </TableCell>

                          <TableCell align="right">{qty}</TableCell>
                          <TableCell align="right">${price.toFixed(2)}</TableCell>
                          <TableCell align="right">${(price * qty).toFixed(2)}</TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </Box>
            </Box>

            {/* Order Info & Summary */}
            <Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
              {/* Order Info */}
              <Box

                sx={{
                  flex: 1,
                  p: { xs: 1.5, sm: 2 },
                  borderRadius: 2,
                  boxShadow: 1,
                }}
              >
                <Typography variant="subtitle1" fontWeight={700}>
                  Order Info
                </Typography>

                <Stack spacing={0.5} sx={{ mt: 1 }}>
                  <Typography variant="body2">
                    <strong>Order ID:</strong> {order.id}
                  </Typography>
                  <Typography variant="body2">
                    <strong>Status:</strong> {order.status}
                  </Typography>
                  <Typography variant="body2">
                    <strong>Payment:</strong> {order.payment_status} / {order.payment_method}
                  </Typography>
                  <Typography variant="body2">
                    <strong>Placed:</strong>{' '}
                    {order.created_at ? new Date(order.created_at).toLocaleString() : '—'}
                  </Typography>
                </Stack>

                <Divider sx={{ my: 1.5 }} />

                <Typography variant="subtitle1" fontWeight={700}>
                  Shipping Address
                </Typography>

                {shipping ? (
                  <Stack spacing={0.3} sx={{ mt: 1 }}>
                    <Typography variant="body2">{shipping.address_line_1}</Typography>
                    {shipping.address_line_2 && (
                      <Typography variant="body2">{shipping.address_line_2}</Typography>
                    )}
                    <Typography variant="body2">
                      {shipping.city}, {shipping.state ?? shipping.stats} {shipping.postal_code}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {shipping.country_code}
                    </Typography>
                  </Stack>
                ) : (
                  <Typography color="text.secondary">—</Typography>
                )}
              </Box>

              {/* Summary */}
              <Box
                sx={{
                  flex: 1,
                  p: { xs: 1.5, sm: 2 },
                  borderRadius: 2,
                  boxShadow: 1,
                }}
              >
                <Typography variant="subtitle1" fontWeight={700}>
                  Summary
                </Typography>

                <Stack spacing={0.5} alignItems="flex-end" sx={{ mt: 1 }}>
                  <Typography variant="body2">Items: {summary.itemCount}</Typography>
                  <Typography variant="body2">Subtotal: ${summary.subtotal.toFixed(2)}</Typography>
                  <Typography variant="h6">Total: ${summary.total.toFixed(2)}</Typography>
                </Stack>
              </Box>
            </Stack>
          </Stack>
        )}
      </DialogContent>

      <DialogActions sx={{ px: { xs: 1.5, sm: 3 }, py: { xs: 1, sm: 2 } }}>
        <Button
          variant="contained"
          fullWidth
          color="primary"
          onClick={onClose}
          sx={{ minWidth: 120, width: { xs: '100%', sm: 'auto' } }}
        >
          Close
        </Button>
      </DialogActions>
    </Dialog>
  );
}
