import React from 'react';
import { SectionHeader } from '@/components/common';
import Link from 'next/link';
import Button from '@mui/material/Button';
import HomeProductSection from '@/components/home/HomeProductSection';
import { homeTopSaleToday } from '@/services/home';
import { Product } from '@/types/Product';

export default async function FlashDeals({ hideCart = false }: { hideCart?: boolean }) {
  const products: Product[] = await homeTopSaleToday(120).catch(() => []);
  return (
    <>
      <SectionHeader
        eyebrow={"Today's"}
        title="Top Sale today"
        action={
          <Button component={Link} href="/products" size="small">
            See All
          </Button>
        }
      />
      {Array.isArray(products) && products.length > 0 ? (
        <>
          <HomeProductSection products={products} title={undefined} hideCart={hideCart} />
        </>
      ) : null}
    </>
  );
}
