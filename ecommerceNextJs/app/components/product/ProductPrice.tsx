import React from 'react';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { getDisplayPrice, formatMoneyUSD } from '@/lib/price';

export default function ProductPrice({ price, salePrice }: { price: string; salePrice?: string }) {
  const primaryNum = getDisplayPrice({ price, sale_price: salePrice });
  return (
    <Stack direction="row" spacing={1.5} alignItems="baseline">
      <Typography variant="h5" fontWeight={800} color="primary.main">
        {formatMoneyUSD(primaryNum)}
      </Typography>
    </Stack>
  );
}
