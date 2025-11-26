import React from 'react';
import { getProductById, getProductList, searchProducts } from '@/services/products';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { ProductGalleryClient, ProductInfoTabs, ProductBuyBoxClient } from '@/components/product';
import { HomeProductSection } from '@/components/home';
import Breadcrumbs from '@mui/material/Breadcrumbs';
import Link from 'next/link';
import Rating from '@mui/material/Rating';
import Avatar from '@mui/material/Avatar';
import Tooltip from '@mui/material/Tooltip';
import ImageWithFallback from '@/components/common/ImageWithFallback';
import { normalizeImageUrl } from '@/lib/media';
import SellerHoverCard from '@/components/seller/SellerHoverCard';
import normalizeSeller from '@/lib/normalizeSeller';
import type { Seller } from '@/types/Seller';

interface Props {
  params: Promise<{ id: string }>;
}

export default async function ProductDetailPage({ params }: Props) {
  const { id } = await params;
  const product = await getProductById(id);
  const related = product?.category?.id
    ? await searchProducts({ category_id: product.category.id, page: 1, per_page: 12 }).catch(
        () => ({ products: [] }),
      )
    : await getProductList(1, 12).catch(() => ({ products: [] }));

  if (!product) {
    return (
      <Box sx={{ p: 4 }}>
        <Typography variant="h5">Product not found</Typography>
      </Box>
    );
  }

  const images: string[] = Array.isArray(product.image)
    ? (product.image as unknown as string[])
    : typeof product.image === 'string'
      ? [product.image]
      : Object.values(product.image || {});

  return (
    <>
        <Box sx={{ px: { xs: 0, sm: 2, md: 4, lg: 10 }, py:  4 }}>
        <Breadcrumbs sx={{ mb: 1 }}>
          <Link href="/" style={{ textDecoration: 'none' }}>
            Home
          </Link>
          {product.category?.id ? (
            <Link
              href={`/products?category_id=${product.category.id}`}
              style={{ textDecoration: 'none' }}
            >
              {product.category.name}
            </Link>
          ) : (
            <Typography color="text.secondary">Category</Typography>
          )}
          <Typography color="text.primary">{product.name}</Typography>
        </Breadcrumbs>
        <Box display="flex" alignItems="center" gap={1} mb={0.5}>
          <Typography variant="h4" fontWeight={800}>
            {product.name}
          </Typography>
          {typeof product.review_count === 'number' && (
            <Rating value={product.rating?.rate ?? 4} readOnly size="small" />
          )}
        </Box>
        <Box display="flex" alignItems="center" gap={1} sx={{ mb: 2 }}>
          {product.seller?.user?.full_name ? (
            (() => {
              const normalized = normalizeSeller(product.seller) as Partial<Seller> | null;
              const name = normalized?.user?.full_name ?? product.seller.user.full_name;
              const avatar = normalized?.user?.image ?? product.seller.user?.image ?? '';
              return (
                <SellerHoverCard seller={normalized ?? undefined}>
                  <Link
                    // seller-store page expects a product id so pass the current product id
                    href={`/seller-store/${product.id}`}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      textDecoration: 'none',
                      color: 'inherit',
                    }}
                  >
                    <Tooltip title={`${name}${normalized?.rating ? ` · Rating: ${normalized.rating}` : ''}${normalized?.user?.phone ? ` · ${normalized.user?.phone}` : ''}`}>
                      <Avatar sx={{ width: 28, height: 28, mr: 1 }}>
                        <ImageWithFallback
                          src={normalizeImageUrl(avatar)}
                          alt={name}
                          style={{ width: 28, height: 28, borderRadius: 999 }}
                        />
                      </Avatar>
                    </Tooltip>
                    <Typography variant="body2" color="text.secondary">
                      {name}
                    </Typography>
                  </Link>
                </SellerHoverCard>
              );
            })()
          ) : (
            <Typography variant="body2" color="text.secondary">
              Seller
            </Typography>
          )}
          <Typography variant="body2" color="text.secondary">
            · Category: {product.category?.name || '—'}
          </Typography>
        </Box>
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', lg: '1.2fr 1fr 0.8fr' },
            gap: 3,
          }}
        >
          {/* Gallery */}
          <Box>
            <ProductGalleryClient images={images} alt={product.name} />
          </Box>
          {/* Summary */}
          <Box>
            {(product.sale_count ?? 0) > 0 && (
              <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 1 }}>
                {product.sale_count} sold
              </Typography>
            )}
            <Box>
              <ProductBuyBoxClient product={product} />
            </Box>
          </Box>
        </Box>
        <Box sx={{ mt: 4 }}>
          <ProductInfoTabs description={product.description} productId={product.id} />
        </Box>
        {related.products.length > 0 && (
          <Box sx={{ mt: 6 }}>
            <Typography variant="h5" fontWeight={800} gutterBottom>
              Related Products
            </Typography>
            <HomeProductSection products={related.products.slice(0, 12)} hideCart />
          </Box>
        )}
        </Box>
    </>
  );
}
