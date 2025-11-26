"use client";
import React, { useEffect, useState } from 'react';
import {
  Dialog, DialogTitle, DialogContent, DialogActions,
  Button, Box, Typography, Chip, Table, TableBody, TableCell,
  TableHead, TableRow, CircularProgress, Avatar, Stack
} from '@mui/material';
import { normalizeImageUrl } from '@/lib/media';
import { orderDetail } from '@/services/sellers/Orders';

type Props = {
  open: boolean;
  orderId?: number;
  onClose: () => void;
};

export default function SellerOrderDetailDialog({ open, orderId, onClose }: Props) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [orderItem, setOrderItem] = useState<any | null>(null);

  useEffect(() => {
    let ignore = false;
    async function load() {
      if (!open || !orderId) return;
      setLoading(true);
      setError(null);
      try {
        const res = await orderDetail(orderId);
        if (!res?.data) throw new Error(`No data for order item ${orderId}`);
        if (!ignore) setOrderItem(res.data);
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

  // Extract nested data safely
  const order = orderItem?.order ?? {};
  const product = orderItem?.product ?? {};
  const buyerObj = order?.buyer?.user ?? order?.buyer ?? {};
  const buyer = buyerObj?.full_name ?? buyerObj?.name ?? '—';
  const buyerEmail = buyerObj?.email ?? '—';
  const buyerPhone = buyerObj?.phone ?? '—';
  const buyerImage = buyerObj?.image ? normalizeImageUrl(buyerObj.image) : undefined;

  // Order info
  const status = order?.status ?? orderItem?.status ?? '—';
  const placed = order?.created_at ? new Date(order.created_at).toLocaleString() : '—';
  const total = Number(order?.total_amount ?? orderItem?.sub_total ?? 0);
  const qty = Number(orderItem?.quantity ?? 1);
  const price = Number(orderItem?.price ?? product?.price ?? 0);
  const subtotal = qty * price;

  // Parse attributes
  let attrColor: string[] = [];
  let attrSize: string[] = [];
  try {
    const parsed = typeof orderItem?.attributes === 'string'
      ? JSON.parse(orderItem.attributes)
      : orderItem?.attributes || {};
    if (Array.isArray(parsed.color)) attrColor = parsed.color;
    if (Array.isArray(parsed.size)) attrSize = parsed.size;
  } catch {}

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="md">
      <DialogTitle>
        Order Item #{orderId}
        {status ? <Chip size="small" label={String(status)} sx={{ ml: 1 }} /> : null}
      </DialogTitle>

      <DialogContent dividers>
        {loading ? (
          <Box display="flex" justifyContent="center" py={4}>
            <CircularProgress size={24} />
          </Box>
        ) : error ? (
          <Typography color="error">{error}</Typography>
        ) : !orderItem ? (
          <Typography color="text.secondary">No order details found.</Typography>
        ) : (
          <Box>
            {/* Order summary */}
            <Box display="flex" flexDirection="column" gap={1.5} mb={3}>
              <Typography variant="body2">
                <strong>Placed:</strong> {placed}
              </Typography>
              <Typography variant="body2">
                <strong>Status:</strong> {String(status)}
              </Typography>
              <Typography variant="body2">
                <strong>Total:</strong> ${total.toFixed(2)}
              </Typography>
              <Box display="flex" alignItems="center" gap={1}>
                {buyerImage && (
                  <Avatar src={buyerImage} sx={{ width: 32, height: 32 }} />
                )}
                <Box>
                  <Typography variant="body2">
                    <strong>Buyer:</strong> {String(buyer)}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {buyerEmail}
                  </Typography>
                  <br />
                  <Typography variant="caption" color="text.secondary">
                    {buyerPhone}
                  </Typography>
                </Box>
              </Box>
            </Box>

            {/* Product table */}
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Product</TableCell>
                  <TableCell>Attributes</TableCell>
                  <TableCell align="right">Qty</TableCell>
                  <TableCell align="right">Price</TableCell>
                  <TableCell align="right">Subtotal</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                <TableRow>
                  <TableCell>
                    <Stack direction="row" spacing={1.5} alignItems="center">
                      <Avatar
                        variant="rounded"
                        src={normalizeImageUrl(
                          product?.image && typeof product.image === 'object'
                            ? Object.values(product.image)[0]
                            : product?.image
                        )}
                        alt={String(product?.name)}
                        sx={{ width: 40, height: 40 }}
                      />
                      <Box>
                        <Typography variant="body2" fontWeight={700}>
                          {String(product?.name ?? `#${orderItem?.product_id}`)}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {product?.description}
                        </Typography>
                      </Box>
                    </Stack>
                  </TableCell>

                  <TableCell>
                    <Stack direction="row" spacing={1} flexWrap="wrap">
                      {attrColor.length > 0 && (
                        <Chip size="small" label={`Color: ${attrColor.join(', ')}`} />
                      )}
                      {attrSize.length > 0 && (
                        <Chip size="small" label={`Size: ${attrSize.join(', ')}`} />
                      )}
                      {attrColor.length === 0 && attrSize.length === 0 && (
                        <Typography variant="caption" color="text.secondary">
                          Default
                        </Typography>
                      )}
                    </Stack>
                  </TableCell>

                  <TableCell align="right">{qty}</TableCell>
                  <TableCell align="right">${price.toFixed(2)}</TableCell>
                  <TableCell align="right">${subtotal.toFixed(2)}</TableCell>
                </TableRow>
              </TableBody>
            </Table>

            {/* Product details */}
            <Box mt={3}>
              <Typography variant="body2">
                <strong>Delivery:</strong>{' '}
                {product?.free_delivery ? 'Free' : `$${product?.delivery_fee}`}
              </Typography>
              <Typography variant="body2">
                <strong>Stock:</strong> {product?.stock}
              </Typography>
              <Typography variant="body2">
                <strong>Sale Count:</strong> {product?.sale_count}
              </Typography>
              <Typography variant="body2">
                <strong>Category ID:</strong> {product?.category_id}
              </Typography>
              <Typography variant="body2">
                <strong>Created At:</strong>{' '}
                {product?.created_at ? new Date(product.created_at).toLocaleString() : '—'}
              </Typography>
            </Box>
          </Box>
        )}
      </DialogContent>

      <DialogActions>
        <Button onClick={onClose}>Close</Button>
      </DialogActions>
    </Dialog>
  );
}
