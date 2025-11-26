import React from 'react';
import { SectionHeader } from '@/components/common';
import HomeProductSection from '@/components/home/HomeProductSection';
import { getHomeTopRated } from '@/services/home';
import Link from 'next/link';
import Button from '@mui/material/Button';

export default async function TopRatedProducts({ hideCart = false }: { hideCart?: boolean }) {
  const products = await getHomeTopRated(180).catch(() => []);
  return (
    <>
      <SectionHeader
        eyebrow="Top Ratings"
        title="Top Rated Products"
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
