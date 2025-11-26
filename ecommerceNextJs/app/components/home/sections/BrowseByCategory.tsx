'use client';
import React, { useEffect, useState } from 'react';
import { Box, Card, CardActionArea, Typography, CircularProgress } from '@mui/material';
import { useRouter, useSearchParams } from 'next/navigation';
import { SectionHeader } from '@/components/common';
import { getHomeCategories } from '@/services/client/homeClient';
import { Category } from '@/types/Category';

type CatWithChildren = Category & { children?: Category[] };

export default function BrowseByCategory() {
  const [categories, setCategories] = useState<CatWithChildren[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const searchParams = useSearchParams();

  const onCategoryClick = (cat: CatWithChildren) => {
    const current = new URLSearchParams(searchParams?.toString() || '');
    current.set('category_id', String(cat.id));
    current.delete('page');
    const qs = current.toString();

    router.push(`/products${qs ? `?${qs}` : ''}`);
  };

  useEffect(() => {
    let mounted = true;

    (async () => {
      try {
        const response = await getHomeCategories().catch(() => []);
        if (!mounted) return;

        const mappedCats: CatWithChildren[] = response.map((c) => ({
          id: Number(c.id) || 0,
          name: c.name,
          slug: '',
          icon: null,
          parent_id: null,
          created_at: '',
          updated_at: '',
          children: [],
        }));

        setCategories(mappedCats);
      } finally {
        if (mounted) setLoading(false);
      }
    })();

    return () => {
      mounted = false;
    };
  }, []);

  return (
    <Box sx={{ my: 6 }}>
      <SectionHeader eyebrow="Categories" title="Browse By Category" />

      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
          <CircularProgress size={28} />
        </Box>
      ) : (
        <Box
          sx={{
            display: 'grid',
            gap: 2,
            gridTemplateColumns: {
              xs: '1fr', // 1 per row on mobile
              sm: 'repeat(2, 1fr)', // 2 per row on small screens
              md: 'repeat(3, 1fr)', // 3 per row on medium and up
              lg: 'repeat(6, 1fr)',
            },
          }}
        >
          {categories.map((cat) => (
            <Card
              key={cat.id}
              elevation={0}
              sx={{
                borderRadius: 3,
                backgroundColor: 'background.paper',
                border: '1px solid',
                borderColor: 'divider',
                transition: 'all 0.25s ease',
                '&:hover': {
                  boxShadow: 3,
                  borderColor: 'transparent',
                  transform: 'translateY(-3px)',
                },
              }}
            >
              <CardActionArea
                onClick={() => onCategoryClick(cat)}
                sx={{
                  py: 2,
                  px: 1,
                  height: 64,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Typography
                  variant="body1"
                  fontWeight={600}
                  noWrap
                  sx={{ color: 'text.primary' }}
                >
                  {cat.name}
                </Typography>
              </CardActionArea>
            </Card>
          ))}
        </Box>
      )}
    </Box>
  );
}
