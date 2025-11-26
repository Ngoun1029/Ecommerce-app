"use client";

import React, { useEffect, useRef, useState } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Stack from '@mui/material/Stack';
import Chip from '@mui/material/Chip';
import ProductList from '@/components/product/ProductList';
import Skeleton from '@mui/material/Skeleton';
import { normalizeImageUrl } from '@/lib/media';

type Props = {
  sellerId: string | number;
  initialItems?: any[];
  initialMetadata?: any;
  perPage?: number;
};

export default function SellerProductsGrid({ sellerId, initialItems = [], initialMetadata = null, perPage = 12 }: Props) {
  const [items, setItems] = useState<any[]>(initialItems ?? []);
  const [metadata, setMetadata] = useState<any>(initialMetadata ?? null);
  const [page, setPage] = useState<number>((initialMetadata?.current_page ?? 1) as number);
  const [loading, setLoading] = useState(false);
  const [hasMore, setHasMore] = useState<boolean>(Boolean(initialMetadata?.has_next_page ?? false));
  const [category, setCategory] = useState<string>('');
  const [availableCategories, setAvailableCategories] = useState<string[]>([]);

  const loaderRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    // Observe loader for infinite scroll
    const el = loaderRef.current;
    if (!el) return;
    const ob = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !loading && hasMore) {
            loadMore();
          }
        });
      },
      { rootMargin: '200px' },
    );
    ob.observe(el);
    return () => ob.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loaderRef.current, loading, hasMore]);

  // derive available categories from initial items
  useEffect(() => {
    try {
      const cats = Array.from(new Set((initialItems ?? []).map((p: any) => p.category_name).filter(Boolean)));
      setAvailableCategories(cats);
    } catch {
      setAvailableCategories([]);
    }
  }, [initialItems]);

  async function loadMore() {
    setLoading(true);
    try {
      const next = (page ?? 1) + 1;
      const qs = new URLSearchParams({ page: String(next), per_page: String(perPage) });
      if (category) qs.set('category_name', category);
      const url = `/api/seller-profile/product-list/${sellerId}?${qs.toString()}`;
      const res = await fetch(url, { credentials: 'same-origin' });
      if (!res.ok) throw new Error('Failed to load');
      const json = await res.json();
      const newItems = (json?.data ?? []) as any[];
      const meta = json?.metadata ?? null;
      setItems((s) => [...s, ...newItems]);
      setMetadata(meta);
      setPage(next);
      setHasMore(Boolean(meta?.has_next_page ?? false));
    } catch (e) {
      // ignore
    } finally {
      setLoading(false);
    }
  }

  async function reloadForCategory(newCategory: string) {
    // reset and fetch page 1 with category filter
    setCategory(newCategory);
    setLoading(true);
    try {
      const qs = new URLSearchParams({ page: '1', per_page: String(perPage) });
      if (newCategory) qs.set('category_name', newCategory);
      const url = `/api/seller-profile/product-list/${sellerId}?${qs.toString()}`;
      const res = await fetch(url, { credentials: 'same-origin' });
      if (!res.ok) throw new Error('Failed to load');
      const json = await res.json();
      const newItems = (json?.data ?? []) as any[];
      const meta = json?.metadata ?? null;
      setItems(newItems);
      setMetadata(meta);
      setPage(meta?.current_page ?? 1);
      setHasMore(Boolean(meta?.has_next_page ?? false));
    } catch (e) {
      // ignore
    } finally {
      setLoading(false);
    }
  }

  return (
    <Box sx={{ mt: 4 }}>
      <Typography variant="h6" fontWeight={800} gutterBottom>
        Products from this seller
      </Typography>

      <Stack direction="row" spacing={2} sx={{ mb: 2, overflowX: 'auto', px: 1 }}>
        <Chip clickable={category === ''} color={category === '' ? 'primary' : 'default'} label={`All (${initialItems.length})`} onClick={() => reloadForCategory('')} />
        {availableCategories.map((c) => (
          <Chip
            key={c}
            clickable
            label={c}
            color={category === c ? 'primary' : 'default'}
            onClick={() => reloadForCategory(c)}
          />
        ))}
      </Stack>

      {/* Render using the shared ProductList for consistent responsive behaviour */}
      <ProductList
        products={items.map((p: any) => ({
          id: p.id,
          category_id: Number(p.category_id ?? 0),
          seller_id: Number(p.seller_id ?? 0),
          name: p.name,
          slug: p.slug ?? '',
          description: p.description ?? '',
          price: String(p.price ?? p.sale_price ?? '0.00'),
          stock: Number(p.stock ?? 0),
          sale_price: String(p.sale_price ?? p.price ?? '0.00'),
          sale_count: p.sale_count ?? 0,
          review_count: p.review_count ?? 0,
          image: typeof p.image === 'string' ? normalizeImageUrl(p.image) : (Array.isArray(p.images) && p.images[0]) || '',
          free_delivery: Boolean(p.free_delivery ?? false),
          delivery_fee: String(p.delivery_fee ?? '0.00'),
          in_stock: Boolean(p.in_stock ?? p.stock > 0),
          badge: p.badge ?? 'none',
          attributes: p.attributes ?? {},
          created_at: p.created_at,
          updated_at: p.updated_at,
          category: p.category_name ? { id: Number(p.category_id ?? 0), name: p.category_name, slug: '', icon: '', parent_id: null, created_at: '', updated_at: '' } : undefined,
          seller: p.seller ?? undefined,
        }))}
      />

      {/* Show skeleton cards while loading additional pages */}
      {loading && (
        <Box sx={{ mt: 2 }}>
          <Box
            sx={{
              display: 'grid',
              gap: 2,
              gridTemplateColumns: { xs: 'repeat(1, 1fr)', sm: 'repeat(2, 1fr)', md: 'repeat(4, 1fr)' },
            }}
          >
            {Array.from({ length: Math.min(perPage, 4) }).map((_, i) => (
              <Box key={`sk-${i}`}>
                <Skeleton variant="rounded" height={180} sx={{ borderRadius: 2 }} />
                <Box sx={{ p: 2 }}>
                  <Skeleton variant="text" width="80%" />
                  <Skeleton variant="text" width="60%" />
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 1 }}>
                    <Skeleton variant="text" width={80} />
                    <Skeleton variant="rectangular" width={88} height={32} sx={{ borderRadius: 2 }} />
                  </Box>
                </Box>
              </Box>
            ))}
          </Box>
        </Box>
      )}

      <div ref={loaderRef} style={{ height: 1, marginTop: 8 }} />
      {loading && <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>Loading…</Typography>}
      {!hasMore && items.length > 0 && <Typography variant="caption" color="text.secondary" sx={{ mt: 1 }}>End of results</Typography>}
    </Box>
  );
}
