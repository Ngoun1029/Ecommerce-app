"use client";
import React, { useEffect, useRef, useState } from 'react';
import Box from '@mui/material/Box';
import CircularProgress from '@mui/material/CircularProgress';
import ProductsTable from './ProductsTable';
import type { Product } from '@/types/Product';

interface Props {
  initialProducts: Product[];
  initialPage: number;
  per_page: number;
  baseQs?: string;
  initialHasNext?: boolean;
}

export default function SellerProductInfiniteList({ initialProducts, initialPage, per_page, baseQs = '', initialHasNext = true }: Props) {
  const [products, setProducts] = useState<Product[]>(initialProducts || []);
  const [page, setPage] = useState<number>(initialPage || 1);
  const [loading, setLoading] = useState(false);
  const [hasNext, setHasNext] = useState<boolean>(initialHasNext ?? true);
  const sentinelRef = useRef<HTMLDivElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
  const sentinelEl = sentinelRef.current;
  const rootEl = containerRef.current ?? null;
    if (!sentinelEl) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const ent = entries[0];
        if (!ent.isIntersecting) return;
        if (loading || !hasNext) return;
        (async () => {
          setLoading(true);
          const next = page + 1;
          try {
            const qs = new URLSearchParams(baseQs || '');
            qs.set('page', String(next));
            qs.set('per_page', String(per_page));
            const url = `/api/sellers/products?${qs.toString()}`;
            const res = await fetch(url, { credentials: 'same-origin' });
            const json = await res.json().catch(() => ({}));
            if (json?.ok || Array.isArray(json?.data)) {
              const nextItems: Product[] = Array.isArray(json.data) ? json.data : (json?.products ?? []);
              const metadata = json.metadata ?? null;
              setProducts((p) => p.concat(nextItems || []));
              setPage(next);
              const nextHas = typeof metadata?.has_next_page === 'boolean' ? metadata.has_next_page : (Array.isArray(nextItems) && nextItems.length >= per_page);
              setHasNext(Boolean(nextHas));
            } else {
              setHasNext(false);
            }
          } catch (e) {
            // eslint-disable-next-line no-console
            console.error('SellerProductInfiniteList fetch error', e);
            setHasNext(false);
          } finally {
            setLoading(false);
          }
        })();
      },
      { root: rootEl, rootMargin: '300px', threshold: 0.1 },
    );

    observer.observe(sentinelEl);
    return () => observer.disconnect();
  }, [page, hasNext, loading, baseQs, per_page]);

  // Always use the container as the scroll root so scrolling/loading happens inside the
  // product list section instead of the whole page. This keeps page length stable.

  return (
    <Box>
      <Box
        ref={containerRef}
        sx={{
          maxHeight: { xs: 'none', md: '65vh' },
          overflowY: { xs: 'visible', md: 'auto' },
          border: 1,
          borderColor: 'divider',
          borderRadius: 2,
          position: 'relative',
        }}
      >
        <ProductsTable products={products} />
        <Box ref={sentinelRef} sx={{ display: 'flex', justifyContent: 'center', py: 2 }}>
          {loading ? (
            <CircularProgress size={24} />
          ) : hasNext ? (
            <Box sx={{ height: 24 }} />
          ) : (
            <Box sx={{ color: 'text.secondary', textAlign: 'center' }}>No more products</Box>
          )}
        </Box>
      </Box>
    </Box>
  );
}
