'use client';
import React from 'react';
import { Product } from '@/types/Product';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Link from 'next/link';
import ProductRowScrollerClient from '@/components/home/ProductRowScrollerClient';
import ProductCard from '@/components/product/ProductCard';

interface HomeProductSectionProps {
  products: Product[];
  title?: string;
  hideCart?: boolean;
}

export default function HomeProductSection({
  products,
  title = '',
  hideCart = false,
}: HomeProductSectionProps) {
  return (
    <Box py={6}>
      {title && (
        <Typography variant="h4" gutterBottom align="center">
          {title}
        </Typography>
      )}

      {/* Horizontal Scrollable Product Cards */}
      <ProductRowScrollerClient>

        {products.map((product) => (
          <Box
            role="link"
            tabIndex={0}
            onClick={() => window.location.href = `/products/${product.id}`}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') window.location.href = `/products/${product.id}`;
            }}
            key={product.id}
            sx={{
              width: '100%',
              height: '100%',
              display: 'flex',
              flexDirection: 'column',
              cursor: 'pointer',
              transition: '0.25s ease',
              borderRadius: 3,
              overflow: 'hidden',
              '&:hover': {
                transform: 'translateY(-4px)',
                boxShadow: '0 6px 20px rgba(0,0,0,0.08)',
              },
              '&:focus-visible': {
                outline: '3px solid #1976d2',
                outlineOffset: '4px',
              },
            }}
          >
            <ProductCard product={product} disableCart={hideCart} />
          </Box>
        ))}
      </ProductRowScrollerClient>

      {/* View All Products Button */}
      <Box display="flex" justifyContent="center" mt={4}>
        <Button
          component={Link}
          href="/products"
          variant="contained"
          color="primary"
          size="large"
        >
          View All Products
        </Button>
      </Box>
    </Box>
  );
}
