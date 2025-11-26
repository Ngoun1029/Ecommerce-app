import React from 'react';
import { SectionHeader } from '@/components/common';
import Link from 'next/link';
import Button from '@mui/material/Button';
import HomeProductSection from '@/components/home/HomeProductSection';
import { homeExploreOurProduct } from '@/services/home';

export default async function ExploreProducts({ hideCart = false }: { hideCart?: boolean }) {
  const products = await homeExploreOurProduct(120).catch(() => []);
  return (
    <>
      <SectionHeader
        eyebrow={'Our Products'}
        title="Explore Our Products"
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
