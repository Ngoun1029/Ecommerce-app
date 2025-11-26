import React from 'react';
import { SectionHeader } from '@/components/common';
import Link from 'next/link';
import Button from '@mui/material/Button';
import HomeProductSection from '@/components/home/HomeProductSection';
import { homeBestSellingProduct } from '@/services/home';

export default async function BestSellingProducts({ hideCart = false }: { hideCart?: boolean }) {
  const products = await homeBestSellingProduct(180).catch(() => []);
  return (
    <>
      <SectionHeader
        eyebrow="This Month"
        title="Best Selling Products"
        action={
          <Button component={Link} href="/products" size="small">
            See All
          </Button>
        }
      />
      {Array.isArray(products) && products.length > 0 ? (
        <HomeProductSection products={products} title={undefined} hideCart={hideCart} />
      ) : null}
    </>
  );
}
