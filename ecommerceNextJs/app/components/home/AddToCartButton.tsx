'use client';
import { Button } from '@mui/material';
import { useCart } from '@/store/CartContext';
import { Product } from '@/types/Product';
import { useMe } from '@/hooks/useMe';
import React from 'react';
import { getDisplayPrice } from '@/lib/price';

export default function AddToCartButton({ product }: { product: Product }) {
  const { addToCart } = useCart();
  const { user } = useMe();
  const [showButton, setShowButton] = React.useState(false); // hidden until mount + role check

  React.useEffect(() => {
    try {
      const cookieRole = document.cookie
        .split(';')
        .map((s) => s.trim())
        .find((s) => s.startsWith('user_role='));
      const cookieRoleVal = cookieRole ? decodeURIComponent(cookieRole.split('=')[1] || '') : undefined;
      const isSeller =
        (!!user && ((user as any).role === 'seller' || (user as any).role?.name === 'seller')) ||
        cookieRoleVal === 'seller';
      if (!isSeller) setShowButton(true);
    } catch {
      // if anything fails, default to showing the button (buyer experience)
      setShowButton(true);
    }
  }, [user]);

  const handleAdd = () => {
    try {
      const cartItem = {
        id: product.id,
        title: product.name,
        price: getDisplayPrice(product),
        image:
          typeof product.image === 'string'
            ? product.image
            : Object.values(product.image || {})[0] || '',
        quantity: 1,
        seller_id: product.seller_id,
        options: {
          color: Array.isArray(product.attributes?.color) && product.attributes?.color.length
            ? String(product.attributes!.color![0])
            : undefined,
          size: Array.isArray(product.attributes?.size) && product.attributes?.size.length
            ? String(product.attributes!.size![0])
            : undefined,
        },
      };
      addToCart(cartItem);
      alert(`${product.name} added to cart!`);
    } catch (error) {
      console.error('Error adding to cart:', error);
      alert('Failed to add item to cart');
    }
  };

  // If not logged in, show disabled button
  if (showButton && !user) {
    return (
      <Button size="small" variant="contained" color="primary" disabled fullWidth>
        Login to Add to Cart
      </Button>
    );
  }
  return (
    <span suppressHydrationWarning>
      {showButton ? (
        <Button size="small" variant="contained" onClick={handleAdd} color="primary" fullWidth>
          Add to Cart
        </Button>
      ) : null}
    </span>
  );
}
