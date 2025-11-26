'use client';
import React from 'react';
import Box from '@mui/material/Box';
import { Product } from '@/types/Product';
import ProductCard from '@/components/product/ProductCard';
import { useRouter } from 'next/navigation';
import { Padding } from '@mui/icons-material';

interface ProductListProps {
  products: Product[];
}

export default function ProductList({ products }: ProductListProps) {
  const router = useRouter();

  const renderCard = (p: Product) => (
    <Box
      key={p.id}
      role="link"
      tabIndex={0}
      onClick={() => router.push(`/products/${p.id}`)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') router.push(`/products/${p.id}`);
      }}
      sx={{
        width: '95%',
        height: '100%', // 👈 force equal height
        display: 'flex', // 👈 needed to stretch children
        flexDirection: 'column', // 👈 stack vertically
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
      <ProductCard product={p} />
    </Box>
  );

  // Remove center alignment when only 1 product exists
  if (products.length === 1) {
    return (
      <Box py={4} px={2}>
        <Box sx={{ maxWidth: { xs: '100%', md: 400 } }}>{renderCard(products[0])}</Box>
      </Box>
    );
  }

  return (
    <Box sx={{padding: 1 } }>
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: {
            xs: 'repeat(1, minmax(0, 1fr))',
            sm: 'repeat(2, minmax(0, 1fr))',
            md: 'repeat(3, minmax(0, 1fr))',
            lg: 'repeat(4, minmax(0, 1fr))',
            xl: 'repeat(5, minmax(0, 1fr))',
          },
        
          alignItems: 'stretch', // 👈 IMPORTANT
        }}
      >
        {products.map((p) => renderCard(p))}
      </Box>
    </Box>
  );
}
