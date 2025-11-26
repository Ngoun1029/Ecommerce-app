'use client';
import React from 'react';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder';
import QuantitySelector from '@/components/product/QuantitySelector';
import { useCart } from '@/store/CartContext';
import type { Product } from '@/types/Product';
import { useMe } from '@/hooks/useMe';
import { getDisplayPrice } from '@/lib/price';

export default function ProductAddToCart({
  product,
  selectedOptions,
}: {
  product: Product;
  selectedOptions?: { color?: string; size?: string };
}) {
  const [qty, setQty] = React.useState(1);
  const { addToCart } = useCart();
  const { user } = useMe();
  const cookieRole =
    typeof document !== 'undefined'
      ? document.cookie
          .split(';')
          .map((s) => s.trim())
          .find((s) => s.startsWith('user_role='))
      : undefined;
  const cookieRoleVal = cookieRole ? decodeURIComponent(cookieRole.split('=')[1] || '') : undefined;
  const isSeller =
    (!!user && (user.role === 'seller' || (user as any).role === 'seller')) ||
    cookieRoleVal === 'seller';
  if (isSeller) return null;
  const image =
    typeof product.image === 'string' ? product.image : Object.values(product.image || {})[0] || '';
  const handleAdd = () => {
    addToCart({
      id: product.id,
      title: product.name,
      price: getDisplayPrice(product),
      image,
      quantity: qty,
      seller_id: product.seller_id,
      options: selectedOptions,
    });
  };
  return (
    <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} alignItems="center">
      <QuantitySelector value={qty} onChange={setQty} min={1} max={product.stock || undefined} />
      <Button
        variant="contained"
        size="large"
        onClick={handleAdd}
        disabled={product.in_stock === false}
      >
        Add to Cart
      </Button>
      <Button variant="outlined" color="secondary" startIcon={<FavoriteBorderIcon />}>
        Wishlist
      </Button>
    </Stack>
  );
}
