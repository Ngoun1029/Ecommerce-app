'use client';
import React from 'react';
import Box from '@mui/material/Box';
import { OrderSummary, ShippingAddressSelector } from '@/components/checkout';
import { AppContainer } from '@/components/common';
import { useCart } from '@/store/CartContext';
import { useRouter } from 'next/navigation';

export default function CheckoutPage() {
  const { cartItems, clearCart } = useCart();
  const router = useRouter();
  const [shippingAddressId, setShippingAddressId] = React.useState<number | string | undefined>(
    undefined,
  );
  const [paymentMethod, setPaymentMethod] = React.useState<'card' | 'cod' | 'paypal' | 'bank_transfer'>('cod');

  const handlePlaceOrder = async () => {
    if (!cartItems.length) {
      alert('Your cart is empty');
      return;
    }
    if (!shippingAddressId) {
      alert('Please add your shipping address before placing the order.');
      return;
    }
    try {
      const order_items = cartItems.map((item) => {
        const rec: Record<string, any> = {
          product_id: item.id,
          quantity: item.quantity,
          price: item.price,
          seller_id: (item as any).seller_id,
        };
        // If your cart item tracks seller_id, include it; otherwise backend may infer from product
            // Optionally include attributes if present
            if ((item as any).attributes && ((item as any).attributes.color || (item as any).attributes.size)) {
              const attrs = (item as any).attributes;
              const norm: Record<string, string[]> = {};
              if (Array.isArray(attrs.color) && attrs.color.length) norm.color = attrs.color.map(String);
              if (Array.isArray(attrs.size) && attrs.size.length) norm.size = attrs.size.map(String);
              if (Object.keys(norm).length) rec.attributes = norm;
            } else if (item.options) {
              const attrs: Record<string, string[]> = {};
              if (item.options.color) attrs.color = [String(item.options.color)];
              if (item.options.size) attrs.size = [String(item.options.size)];
              if (Object.keys(attrs).length) rec.attributes = attrs;
            }
        return rec;
      });

      const payload = {
        status: 'pending',
        payment_status: 'unpaid',
        payment_method: paymentMethod,
        shipping_address_id: shippingAddressId,
        order_items,
      };

      const res = await fetch('/api/account/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify(payload),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        const msg = (json && (json.error || json.message)) || 'Failed to place order';
        throw new Error(String(msg));
      }
      clearCart();
      router.push('/account/orders');
    } catch (e) {
      alert('Order failed: ' + (e instanceof Error ? e.message : String(e)));
    }
  };

  return (
    <>
      {/* <AppContainer> */}
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', lg: '2fr 1fr' }, gap: 3, py: 4 }}>
          <Box>
            <ShippingAddressSelector onSelected={setShippingAddressId} />
          </Box>
          <OrderSummary onPlaceOrder={handlePlaceOrder} paymentMethod={paymentMethod} onPaymentChange={(m) => setPaymentMethod(m as any)} />
        </Box>
      {/* </AppContainer> */}
    </>
  );
}
