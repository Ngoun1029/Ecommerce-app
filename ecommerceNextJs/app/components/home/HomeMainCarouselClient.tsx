"use client";
import React from 'react';
import { Box, Typography, Button } from '@mui/material';
import Image from 'next/image';
import Link from 'next/link';

type Slide = {
  title: string;
  subtitle?: string;
  image: string;
  ctaText?: string;
  ctaHref?: string;
};

export default function HomeMainCarouselClient({ slides }: { slides: Slide[] }) {
  const slide = slides && slides.length ? slides[0] : { title: '', image: '' } as Slide;

  return (
    <Box
      sx={{
        position: 'relative',
        width: '100%',
        minWidth: 0,
        borderRadius: 4,
        overflow: 'hidden',
        bgcolor: '#18181b',
        color: '#fff',
        minHeight: { xs: 320, md: 380 },
        boxShadow: 6,
        transition: 'box-shadow 0.3s',
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        maxWidth: '100%',
      }}
    >
      {/* Background image with overlay gradient */}
      <Box sx={{ position: 'absolute', inset: 0, zIndex: 1 }}>
        <Image
          src={slide.image}
          alt={slide.title}
          fill
          sizes="100vw"
          style={{ objectFit: 'cover', filter: 'brightness(0.85)' }}
          priority
        />
        <Box
          sx={{
            position: 'absolute',
            inset: 0,
            background:
              'linear-gradient(90deg, rgba(24,24,27,0.92) 0%, rgba(24,24,27,0.7) 55%, rgba(24,24,27,0.15) 100%)',
          }}
        />
      </Box>

      {/* Foreground content */}
      <Box
        sx={{
          position: 'relative',
          zIndex: 2,
          display: { xs: 'grid', md: 'flex' },
          gridTemplateRows: { xs: 'auto auto', md: undefined },
          gridTemplateAreas: { xs: '"image" "text"', md: undefined },
          flexDirection: { md: 'row' },
          alignItems: 'stretch',
          // Increased mobile height so CTA/button is fully visible
          height: { xs: 610, md: 400 },
        }}
      >
        {/* Text / CTA */}
        <Box
          sx={{
            flex: 1,
            minWidth: 0,
            gridArea: { xs: 'text', md: 'auto' },
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            px: { xs: 3, md: 6 },
            py: { xs: 5, md: 0 },
            background: {
              xs: 'rgba(24,24,27,0.90)',
              md: 'rgba(24,24,27,0.55)',
            },
            backdropFilter: { xs: 'none', md: 'blur(8px)' },
            borderRadius: { xs: '24px 24px 0 0', md: 6 },
          }}
        >
          {slide.subtitle && (
            <Typography
              variant="body2"
              sx={{
                opacity: 0.85,
                color: '#a5b4fc',
                fontWeight: 600,
                letterSpacing: 0.5,
                maxHeight: '4.5em',
                overflow: 'hidden',
                display: '-webkit-box',
                WebkitLineClamp: 3,
                WebkitBoxOrient: 'vertical',
                textOverflow: 'ellipsis',
                lineHeight: 1.5,
                fontSize: { xs: 14, md: 16 },
              }}
            >
              {slide.subtitle}
            </Typography>
          )}
          <Typography
            variant="h3"
            fontWeight={900}
            sx={{ mb: 2, mt: 1, lineHeight: 1.1, fontSize: { xs: 20, md: 40 } }}
          >
            {slide.title}
          </Typography>
          {slide.ctaHref && (
            <Button
              component={Link}
              href={slide.ctaHref}
              variant="contained"
              color="primary"
              size="large"
              sx={{
                mt: 2,
                borderRadius: 3,
                fontWeight: 700,
                px: 4,
                py: 1.6,
                fontSize: 18,
                boxShadow: '0 2px 16px 0 #6366f180',
              }}
            >
              {slide.ctaText || 'Shop Now'}
            </Button>
          )}
        </Box>

        {/* Product image section (below text on mobile) */}
        <Box
          sx={{
            flex: 1,
            minWidth: 0,
            gridArea: { xs: 'image', md: 'auto' },
            maxWidth: { xs: '100%', md: '50%' },
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            // Bump image height slightly to balance taller layout
            height: { xs: 360, sm: 400, md: '100%' },
            borderRadius: { xs: '0 0 24px 24px', md: 8 },
            overflow: 'hidden',
            position: 'relative',
            p: { xs: 2, md: 0 },
          }}
        >
          <Image
            src={slide.image}
            alt={slide.title}
            fill
            sizes="100vw"
            style={{ objectFit: 'contain' }}
            priority
          />
        </Box>
      </Box>
    </Box>
  );
}
