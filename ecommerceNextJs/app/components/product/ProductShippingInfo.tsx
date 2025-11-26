import React from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import LocalShippingIcon from '@mui/icons-material/LocalShipping';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';

export default function ProductShippingInfo({
  freeDelivery,
  deliveryFee,
  inStock,
  stock,
}: {
  freeDelivery?: boolean;
  deliveryFee?: string;
  inStock?: boolean;
  stock?: number;
}) {
  return (
    <Box
      sx={{
        bgcolor: 'grey.50',
        border: '1px solid',
        borderColor: 'divider',
        p: 2,
        borderRadius: 2,
      }}
    >
      <Typography variant="subtitle2" gutterBottom>
        Shipping
      </Typography>
      <Box display="flex" alignItems="center" gap={1}>
        <LocalShippingIcon fontSize="small" />
        <Typography variant="body2">
          {freeDelivery
            ? 'Free delivery available'
            : deliveryFee
              ? `Delivery fee: $${deliveryFee}`
              : 'Delivery info at checkout'}
        </Typography>
      </Box>
      <Box display="flex" alignItems="center" gap={1} mt={1}>
        <CheckCircleIcon color={inStock ? 'success' : 'disabled'} fontSize="small" />
        <Typography variant="body2" color={inStock ? 'success.main' : 'text.secondary'}>
          {inStock
            ? `In stock${typeof stock === 'number' ? ` (${stock} available)` : ''}`
            : 'Out of stock'}
        </Typography>
      </Box>
    </Box>
  );
}
