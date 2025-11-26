'use client';
import React, { useEffect, useState } from 'react';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import CardMedia from '@mui/material/CardMedia';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Box from '@mui/material/Box';
import Link from 'next/link';
import Avatar from '@mui/material/Avatar';
import Tooltip from '@mui/material/Tooltip';
import ImageWithFallback from '@/components/common/ImageWithFallback';
import { normalizeImageUrl } from '@/lib/media';
import SellerHoverCard from '@/components/seller/SellerHoverCard';
import { getDisplayPrice, formatMoneyUSD } from '@/lib/price';
import { Product } from '@/types/Product';
import AddToCartButton from '@/components/home/AddToCartButton';

export default function ProductCard({
  product,
  onAddToCart,
  compact = false,
  disableCart = false,
}: {
  product: Product;
  onAddToCart?: (product: Product) => void;
  compact?: boolean;
  disableCart?: boolean;
}) {
  const sellerUser = product?.seller?.user;

  const [sellerAvatar, setSellerAvatar] = useState<string | null>(
    sellerUser?.image || (sellerUser as any)?.avatar_url || null,
  );

  const [sellerDisplayName, setSellerDisplayName] = useState<string>(
    sellerUser?.full_name || sellerUser?.email || 'Seller',
  );

  useEffect(() => {
    let active = true;
    if (sellerAvatar) return;
    const sellerId = product.seller?.id || product.seller_id;
    if (!sellerId) return;

    (async () => {
      try {
        const res = await fetch(`/api/seller-profile/${sellerId}`, {
          headers: { Accept: 'application/json' },
          credentials: 'same-origin',
        });
        const json = await res.json().catch(() => ({}));
        const data = json.data ?? json;
        if (!active || !data) return;

        const user = data.user ?? data;

        const img = user?.image || user?.avatar_url || data?.logo_url || null;

        const name = user?.full_name || user?.email || data?.shop_name || data?.shop_slug || null;

        if (img) setSellerAvatar(img);
        if (name) setSellerDisplayName(String(name));
      } catch (_) {}
    })();

    return () => {
      active = false;
    };
  }, [product, sellerAvatar]);

  const primaryImage = (() => {
    const raw = product.image;
    if (typeof raw === 'string') return normalizeImageUrl(raw) || raw;
    if (raw && typeof raw === 'object') {
      const first = Object.values(raw)[0];
      return typeof first === 'string' ? normalizeImageUrl(first) || first : null;
    }
    return '/image/iphone14.jpg';
  })();

  return (
    <Card
      sx={{
        borderRadius: 3,
        overflow: 'hidden',
        boxShadow: compact ? 1 : '0px 3px 12px rgba(0,0,0,0.08)',
        transition: 'all 0.25s ease',
        background: '#fff',
        '&:hover': {
          transform: compact ? 'none' : 'translateY(-5px)',
          boxShadow: '0px 8px 22px rgba(0,0,0,0.12)',
        },
      }}
    >
      <CardMedia
        component="img"
        image={primaryImage ?? undefined}
        alt={product.name}
        sx={{
          width: '100%',
          height: 250, // <-- fixed height
          objectFit: 'cover', // crop the image nicely
          background: '#f4f4f4',
        }}
      />

      <CardContent sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column', p: 2 }}>
        <Typography
          variant={compact ? 'subtitle2' : 'subtitle1'}
          fontWeight={600}
          sx={{
            mb: 0.5,
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            lineHeight: 1.3,
          }}
        >
          {product.name}
        </Typography>

        {product.category?.name && (
          <Typography variant="caption" color="text.secondary" sx={{ mb: 1 }}>
            {product.category.name}
          </Typography>
        )}

        {/* Seller Info */}
        {product.seller && (
          <Box display="flex" alignItems="center" gap={1} sx={{ mb: 1 }}>
            <SellerHoverCard seller={product.seller}>
              <Link
                href={`/seller-store/${product.id}`}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  color: 'inherit',
                  textDecoration: 'none',
                }}
                onClick={e => {
                  e.stopPropagation();
                }}
              >
                <Tooltip title={`Seller: ${sellerDisplayName}`}>
                  <Avatar sx={{ width: 28, height: 28, bgcolor: '#eee' }}>
                    {sellerAvatar ? (
                      <ImageWithFallback
                        src={normalizeImageUrl(sellerAvatar) || sellerAvatar}
                        alt={sellerDisplayName}
                        style={{
                          width: '100%',
                          height: '100%',
                          borderRadius: '50%',
                          objectFit: 'cover',
                        }}
                      />
                    ) : (
                      sellerDisplayName.charAt(0).toUpperCase()
                    )}
                  </Avatar>
                </Tooltip>
                <Typography variant="body2" color="text.secondary" noWrap sx={{ ml: 0.5 }}>
                  {sellerDisplayName}
                </Typography>
              </Link>
            </SellerHoverCard>
          </Box>
        )}

        {/* Price + Cart */}
        <Box mt="auto">
          <Typography variant={compact ? 'subtitle2' : 'h6'} color="primary" fontWeight={700}>
            {formatMoneyUSD(getDisplayPrice(product))}
          </Typography>

          {!disableCart && (
            <Box
              mt={1.5}
              onClick={(e) => {
                // Allow the button's own onClick to run while preventing card-level clicks
                e.stopPropagation();
                // Do not call preventDefault here to avoid interfering with child button clicks
              }}
            >
              {/* Disable cart action when out of stock */}
              {(!product.in_stock || (typeof product.stock === 'number' && product.stock <= 0)) ? (
                <Button variant="outlined" size="small" fullWidth sx={{ borderRadius: 2, py: 1 }} disabled>
                  Out of Stock
                </Button>
              ) : onAddToCart ? (
                <Button
                  variant="contained"
                  size="small"
                  fullWidth
                  sx={{ borderRadius: 2, py: 1 }}
                  onClick={(ev) => {
                    ev.stopPropagation();
                    onAddToCart(product);
                  }}
                >
                  Add to Cart
                </Button>
              ) : (
                <AddToCartButton product={product} />
              )}
            </Box>
          )}
        </Box>
      </CardContent>
    </Card>
  );
}
