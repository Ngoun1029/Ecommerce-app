// Modern CartDrawer component for e-commerce
'use client';
import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useCart } from '@/store/CartContext';
import Drawer from '@mui/material/Drawer';
import IconButton from '@mui/material/IconButton';
import Badge from '@mui/material/Badge';
import SvgIcon from '@mui/material/SvgIcon';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import Image from 'next/image';
// Use a plain <img> tag for cart thumbnails to avoid next/image external domain config issues

export default function CartDrawer() {
  const [open, setOpen] = useState(false);
  const [isClient, setIsClient] = useState(false);
  const { cartItems, removeFromCart, updateQuantity } = useCart();
  const router = useRouter();

  // Prevent hydration mismatch by only showing cart count after client mount
  useEffect(() => {
    setIsClient(true);
  }, []);

  const itemCount = isClient ? cartItems.reduce((sum, item) => sum + item.quantity, 0) : 0;
  const total = isClient ? cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0) : 0;

  const handleCheckout = () => {
    setOpen(false);
    // Use client-side navigation to avoid a full page reload
    router.push('/checkout');
  };

  return (
    <>
      <IconButton color="inherit" onClick={() => setOpen(true)}>
        <Badge badgeContent={itemCount} color="error">
          <SvgIcon fontSize="medium" aria-hidden="true">
            <path d="M7 18c-1.1 0-1.99.9-1.99 2S5.9 22 7 22s2-.9 2-2-.9-2-2-2zM1 2h2l3.6 7.59-1.35 2.45A1 1 0 0 0 6 13h12v-2H7.42l.93-1.68L17 4H5.21L4.27 2H1zM17 18c-1.1 0-1.99.9-1.99 2S15.9 22 17 22s2-.9 2-2-.9-2-2-2z" />
          </SvgIcon>
        </Badge>
      </IconButton>
      <Drawer anchor="right" open={open} onClose={() => setOpen(false)}>
        <Box sx={{ width: 350, p: 2 }}>
          <Typography variant="h6" gutterBottom>
            Shopping Cart
          </Typography>
          <Divider sx={{ mb: 2 }} />
          {cartItems.length === 0 ? (
            <Typography color="text.secondary">Your cart is empty.</Typography>
          ) : (
            <>
              {cartItems.map((item) => {
                const getSrc = (img: unknown) => {
                  if (!img) return '/image/iphone14.jpg';
                  if (typeof img === 'string') return img;
                  // common shapes: { url: string } or { src: string }
                  if (typeof img === 'object' && img !== null) {
                    const obj = img as Record<string, unknown>;
                    const url = typeof obj['url'] === 'string' ? (obj['url'] as string) : undefined;
                    const src = typeof obj['src'] === 'string' ? (obj['src'] as string) : undefined;
                    return url || src || '/image/iphone14.jpg';
                  }
                  return '/image/iphone14.jpg';
                };
                const thumb = getSrc(item.image);

                return (
                  <Box key={item.id} display="flex" alignItems="center" mb={2}>
                    <Image
                      src={thumb}
                      alt={item.title || 'product'}
                      width={60}
                      height={60}
                      style={{ objectFit: 'contain', marginRight: 12 }}
                    />
                    <Box flex={1}>
                      <Typography variant="body1" noWrap>
                        {item.title}
                      </Typography>
                      <Box display="flex" alignItems="center">
                        <Button
                          size="small"
                          aria-label={`Decrease quantity for ${item.title}`}
                          onClick={() => updateQuantity(item.id, item.quantity - 1)}
                        >
                          -
                        </Button>
                        <Typography variant="body2" color="text.secondary" mx={1}>
                          {item.quantity}
                        </Typography>
                        <Button
                          size="small"
                          aria-label={`Increase quantity for ${item.title}`}
                          onClick={() => updateQuantity(item.id, item.quantity + 1)}
                        >
                          +
                        </Button>
                        <Typography variant="body2" color="text.secondary" ml={2}>
                          ${item.price}
                        </Typography>
                      </Box>
                    </Box>
                    <Button
                      size="small"
                      color="error"
                      aria-label={`Remove ${item.title} from cart`}
                      onClick={() => removeFromCart(item.id)}
                    >
                      Remove
                    </Button>
                  </Box>
                );
              })}
              <Divider sx={{ my: 2 }} />
              <Typography variant="subtitle1" fontWeight={700} mb={2}>
                Total: ${total.toFixed(2)}
              </Typography>
              <Button variant="contained" color="primary" fullWidth onClick={handleCheckout}>
                Checkout
              </Button>
            </>
          )}
        </Box>
      </Drawer>
    </>
  );
}
