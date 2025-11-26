import React, { Suspense } from 'react';
import { Box, Skeleton } from '@mui/material';
import {
  FlashDeals,
  ExploreProducts,
  BrowseByCategory,
  BestSellingProducts,
  HomeHero,
} from '@/components/home';

export default function HomeContent({ hideCart = false }: { hideCart?: boolean }) {
  // Fetch data on server side for better SEO and performance
  // Sections fetch their own data server-side with ISR

  return (
    <Box sx={{ px: { xs: 0, sm: 2, md: 4, lg: 10 } }}>
      <Box
        display="flex"
        justifyContent="space-between"
        flexDirection={{ xs: 'column', md: 'row' }}
        sx={{ my: 4 }}
      >
        <HomeHero />
      </Box>

      {/* Flash Deals */}
      <Suspense fallback={<SectionSkeleton cards={6} titleWidth={160} />}>
        <FlashDeals hideCart={hideCart} />
      </Suspense>

      {/* Browse By Category */}
      <Suspense fallback={<CategorySkeleton count={6} />}>
        <BrowseByCategory />
      </Suspense>

      {/* Best Selling Products */}
      <Suspense fallback={<SectionSkeleton cards={6} titleWidth={200} />}>
        <BestSellingProducts hideCart={hideCart} />
      </Suspense>

      {/* Explore Our Products */}
      <Suspense fallback={<SectionSkeleton cards={8} titleWidth={220} />}>
        <ExploreProducts hideCart={hideCart} />
      </Suspense>
    </Box>
  );
}

function SectionSkeleton({ cards = 6, titleWidth = 180 }: { cards?: number; titleWidth?: number }) {
  return (
    <Box sx={{ my: 4 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
        <Skeleton variant="rounded" width={80} height={24} />
        <Skeleton variant="text" width={titleWidth} height={32} />
      </Box>
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: 'repeat(2, 1fr)', md: `repeat(${Math.min(cards, 4)}, 1fr)` },
          gap: 2,
        }}
      >
        {Array.from({ length: cards }).map((_, i) => (
          <Box key={i}>
            <Skeleton variant="rounded" height={180} sx={{ mb: 1, borderRadius: 2 }} />
            <Skeleton variant="text" width="80%" />
            <Skeleton variant="text" width="60%" />
          </Box>
        ))}
      </Box>
    </Box>
  );
}

function CategorySkeleton({ count = 6 }: { count?: number }) {
  return (
    <Box sx={{ my: 6 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
        <Skeleton variant="rounded" width={80} height={24} />
        <Skeleton variant="text" width={200} height={32} />
      </Box>
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: 'repeat(2, 1fr)', sm: 'repeat(3, 1fr)', md: 'repeat(6, 1fr)' },
          gap: 2,
        }}
      >
        {Array.from({ length: count }).map((_, i) => (
          <Skeleton key={i} variant="rounded" height={64} sx={{ borderRadius: 2 }} />
        ))}
      </Box>
    </Box>
  );
}
