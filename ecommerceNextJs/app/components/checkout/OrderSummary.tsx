'use client';
import React from 'react';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';
import Divider from '@mui/material/Divider';
import Button from '@mui/material/Button';
import { useCart } from '@/store/CartContext';
import Avatar from '@mui/material/Avatar';
import Stack from '@mui/material/Stack';

export default function OrderSummary({
  onPlaceOrder,
  paymentMethod,
  onPaymentChange,
}: {
  onPlaceOrder?: () => void;
  paymentMethod?: string;
  onPaymentChange?: (m: string) => void;
}) {
  const { cartItems } = useCart();
  const subtotal = cartItems.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const shipping: number = 0;
  const total = subtotal + shipping;

  return (
    <Paper
      elevation={1}
      sx={{ p: 3, borderRadius: 2, position: 'sticky', top: 24, height: 'fit-content' }}
    >
      <Typography variant="h6" fontWeight={700} mb={2}>
        Order Summary
      </Typography>
      {/* Product list */}
      <Box sx={{ mb: 2 }}>
        {cartItems.length ? (
          <Stack spacing={1.5}>
            {cartItems.map((item) => (
              <Box key={`sum-${item.id}`} sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Avatar
                  src={item.image}
                  alt={item.title}
                  sx={{ width: 36, height: 36, borderRadius: 2, bgcolor: 'grey.100' }}
                >
                  {item.title?.[0]?.toUpperCase()}
                </Avatar>
                <Box sx={{ flexGrow: 1, minWidth: 0 }}>
                  <Typography variant="body2" sx={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {item.title}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Qty: {item.quantity}
                    {item.attributes?.color?.length ? ` · Color: ${item.attributes.color.join(', ')}` : ''}
                    {item.attributes?.size?.length ? ` · Size: ${item.attributes.size.join(', ')}` : ''}
                  </Typography>
                </Box>
                <Typography variant="body2" fontWeight={600}>${(item.price * item.quantity).toFixed(2)}</Typography>
              </Box>
            ))}
          </Stack>
        ) : (
          <Typography variant="body2" color="text.secondary">Your cart is empty</Typography>
        )}
      </Box>
      <Box display="flex" justifyContent="space-between" mb={1}>
        <Typography color="text.secondary">Subtotal</Typography>
        <Typography>${subtotal.toFixed(2)}</Typography>
      </Box>
      <Box display="flex" justifyContent="space-between" mb={1}>
        <Typography color="text.secondary">Shipping</Typography>
        <Typography>{shipping === 0 ? 'Free' : `$${shipping.toFixed(2)}`}</Typography>
      </Box>
      <Divider sx={{ my: 1.5 }} />
      {/* Payment method selector */}
      <Box sx={{ my: 1 }}>
        <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 1 }}>
          Payment method
        </Typography>
        <Box role="radiogroup" aria-label="Payment method">
          <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
            {['card', 'cod', 'paypal', 'bank_transfer'].map((m) => (
              <Button
                key={m}
                variant={paymentMethod === m ? 'contained' : 'outlined'}
                size="small"
                onClick={() => onPaymentChange?.(m)}
                sx={{ textTransform: 'none' }}
              >
                {m === 'cod' ? 'Cash on Delivery' : m.replace('_', ' ').replace(/\b\w/g, (c) => c.toUpperCase())}
              </Button>
            ))}
          </Box>
        </Box>
      </Box>
      <Box display="flex" justifyContent="space-between" mb={2}>
        <Typography fontWeight={700}>Total</Typography>
        <Typography fontWeight={700}>${total.toFixed(2)}</Typography>
      </Box>
      <Button variant="contained" color="primary" fullWidth onClick={onPlaceOrder}>
        Place Order
      </Button>
    </Paper>
  );
}
