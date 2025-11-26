import React from 'react';
import { SectionHeader } from '@/components/common';
import Link from 'next/link';
import Button from '@mui/material/Button';
import HomeProductSection from '@/components/home/HomeProductSection';
import { getProductList } from '@/services/products';

export default async function NewArrivals({ hideCart = false }: { hideCart?: boolean }) {
  // List a broad set of products for the New Arrivals section (Bonik-style)
  const { products } = await getProductList(1, 50).catch(() => ({ products: [] }));
  return (
    <>
      <SectionHeader
        eyebrow={'Featured'}
        title="New Arrivals"
        action={
          <Button component={Link} href="/products" size="small">
            See All
          </Button>
        }
      />
      {products && products.length > 0 ? (
        <HomeProductSection products={products} title={undefined} hideCart={hideCart} />
      ) : null}
    </>
  );
}
