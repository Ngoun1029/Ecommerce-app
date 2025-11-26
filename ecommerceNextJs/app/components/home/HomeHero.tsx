// Hero section for homepage
import React from 'react';
import Box from '@mui/material/Box';
import CategorySidebar from './CategorySidebar';
import MobileCategoryToggle from './MobileCategoryToggle';
import HomeMainCarouselClient from './HomeMainCarouselClient';
import { homeBanners, homeCategory } from '@/services/home';

export default async function HomeHero() {
  // Fetch banners and categories on the server via services (with ISR)
  const rawBanners = await homeBanners(300).catch(() => []);
  const banners: Array<Record<string, unknown>> = Array.isArray(rawBanners)
    ? rawBanners.map((b) => (b && typeof b === 'object' ? (b as Record<string, unknown>) : {}))
    : [];
  const categories = await homeCategory(600).catch(() => []);
  const useLocal = process.env.NEXT_PUBLIC_USE_LOCAL_BANNERS === 'true';
  const localSlides = [
    { title: 'Name product', subtitle: 'Description of product', image: '/image/iphone14.jpg' },
    { title: 'Big Discount', subtitle: 'Save up to 50%', image: '/image/iphone14.jpg' },
    { title: 'Latest Arrivals', subtitle: 'Shop Now', image: '/image/iphone14.jpg' },
  ];
  const toAbsolute = (u?: string) => {
    if (!u) return '/image/banners/banner1.jpg';
    if (/^https?:\/\//i.test(u)) return u;
    const filesBase =
      process.env.NEXT_PUBLIC_FILES_BASE_URL || process.env.NEXT_PUBLIC_IMAGE_BASE || '';
    if (filesBase) return `${filesBase.replace(/\/+$/, '')}/${u.replace(/^\/+/, '')}`;
    const apiBase = process.env.NEXT_PUBLIC_BASE_URL || process.env.API_BASE_URL || '';
    if (apiBase) {
      const trimmed = apiBase.replace(/\/+$/, '');
      const origin = trimmed.endsWith('/api') ? trimmed.slice(0, -4) : trimmed;
      return `${origin}/${u.replace(/^\/+/, '')}`;
    }
    return u;
  };

  // Banner API returns an array of products
  const extractImage = (img: unknown): string | undefined => {
    if (!img) return undefined;
    if (typeof img === 'string') return img;
    // try common keys
    const keys = [
      'url',
      'src',
      'image',
      'original',
      'thumbnail',
      'large',
      'medium',
      'small',
    ] as const;
    if (typeof img === 'object' && img) {
      const rec = img as Record<string, unknown>;
      for (const k of keys) {
        if (typeof rec[k] === 'string') return rec[k] as string;
      }
    }
    // try first string value
    if (typeof img === 'object' && img) {
      for (const v of Object.values(img as Record<string, unknown>)) {
        if (typeof v === 'string') return v;
      }
    }
    return undefined;
  };

  const slides = useLocal
    ? localSlides
    : Array.isArray(banners) && banners.length > 0
      ? banners.map((rec) => {
          // Map real API fields
          const image =
            typeof rec.product_image === 'string' ? rec.product_image : '/image/iphone14.jpg';
          const title = typeof rec.product_name === 'string' ? rec.product_name : 'Promotion';
          const subtitle =
            typeof rec.product_description === 'string' ? rec.product_description : '';
          const link = `/products/${String(rec.id ?? '')}`;
          return {
            title,
            subtitle,
            image: toAbsolute(image),
            ctaText: 'Shop Now',
            ctaHref: link,
          };
        })
      : localSlides;
  return (
    <Box
      sx={{
        bgcolor: 'transparent',
        display: 'flex',
        flexDirection: { xs: 'column', md: 'row' },
        justifyContent: 'flex-start',
        alignItems: 'stretch',
        minHeight: { xs: 300, md: 400 },
        mb: 4,
        gap: 4,
        width: '100%',
        maxWidth: '100vw',
      }}
    >
      {/* Sticky mobile toggle */}
      {/* <MobileCategoryToggle /> */}
      {/* Desktop sidebar (fixed width) - hidden on small screens */}
      {/* <Box
        sx={{
          display: { xs: 'none', md: 'block' },
          width: { md: 260 },
          mr: { md: 4 },
        }}
      >
        
      </Box> */}
      <CategorySidebar />

      <Box sx={{ flex: '1 1 0%', minWidth: 0, width: '100%' }}>
        <HomeMainCarouselClient slides={slides} />
      </Box>
      {/* Banner / Carousel */}
      {/* <Box sx={{ flex: 1 }}></Box> */}
      {/* Product Image */}
    </Box>
  );
}
