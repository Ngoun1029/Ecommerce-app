'use client';
import React from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import type { Product } from '@/types/Product';
import ProductPrice from '@/components/product/ProductPrice';
import VariantSelectors from '@/components/product/VariantSelectors';
import ProductAddToCart from '@/components/product/ProductAddToCart';

export default function ProductBuyBoxClient({ product }: { product: Product }) {
  const [options, setOptions] = React.useState<{ color?: string; size?: string }>({});
  const short = product.description?.slice(0, 220) ?? '';
  const showEllipsis = !!product.description && product.description.length > 220;

  return (
    <Box>
      <Box sx={{ mb: 1 }}>
        <ProductPrice price={product.price} salePrice={product.sale_price} />
      </Box>
      {product.badge && product.badge !== 'none' && (
        <Typography
          variant="caption"
          color="secondary"
          sx={{
            display: 'inline-block',
            border: '1px solid',
            borderColor: 'secondary.main',
            px: 1,
            py: 0.25,
            borderRadius: 1,
            mb: 1,
          }}
        >
          {product.badge}
        </Typography>
      )}
      <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
        {short}
        {showEllipsis ? '…' : ''}
      </Typography>
      <Box sx={{ mt: 2 }}>
        <VariantSelectors variants={product.attributes} onChange={setOptions} />
      </Box>
      <Box sx={{ mt: 2 }}>
        <ProductAddToCart product={product} selectedOptions={options} />
      </Box>
    </Box>
  );
}
