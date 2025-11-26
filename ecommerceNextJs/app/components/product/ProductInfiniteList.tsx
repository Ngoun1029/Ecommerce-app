'use client';
import React, { useEffect, useRef, useState } from 'react';
import Box from '@mui/material/Box';
import CircularProgress from '@mui/material/CircularProgress';
import ProductList from './ProductList';
import type { Product } from '@/types/Product';
import { getDisplayPrice } from '@/lib/price';

interface Props {
  initialProducts: Product[];
  initialPage: number;
  per_page: number;
  baseQs?: string;
  initialHasNext?: boolean;
  filterMin?: number | undefined;
  filterMax?: number | undefined;
}

export default function ProductInfiniteList({ initialProducts, initialPage, per_page, baseQs = '', initialHasNext = true, filterMin, filterMax }: Props) {
  const filterProducts = (items: Product[] | undefined) => {
    if (!Array.isArray(items)) return [] as Product[];
    if (filterMin == null && filterMax == null) return items;
    return items.filter((p) => {
      const price = getDisplayPrice(p);
      if (filterMin != null && price < filterMin) return false;
      if (filterMax != null && price > filterMax) return false;
      return true;
    });
  };

  const [products, setProducts] = useState<Product[]>(filterProducts(initialProducts) || []);
  const [page, setPage] = useState<number>(initialPage || 1);
  const [loading, setLoading] = useState(false);
  const [hasNext, setHasNext] = useState<boolean>(initialHasNext ?? true);
  const sentinelRef = useRef<HTMLDivElement | null>(null);

  // Reset list when incoming props change (e.g., user selected a new category)
  useEffect(() => {
    setProducts(filterProducts(initialProducts) || []);
    setPage(initialPage || 1);
    setHasNext(initialHasNext ?? true);
  }, [initialProducts, initialPage, initialHasNext, baseQs, filterMin, filterMax]);

  useEffect(() => {
    const sentinelEl = sentinelRef.current;
    const rootEl = null; // Use the viewport as the scroll root for better, natural page scrolling
    if (!sentinelEl) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const ent = entries[0];
        if (!ent.isIntersecting) return;
        if (loading || !hasNext) return;
        // load next page
        (async () => {
          setLoading(true);
          const next = page + 1;
            try {
            const qs = new URLSearchParams(baseQs || '');
            qs.set('page', String(next));
            qs.set('per_page', String(per_page));
            const isFiltered = qs.has('search') || qs.has('category_id') || qs.has('min_price') || qs.has('max_price');
            const url = `${isFiltered ? '/api/product/search' : '/api/product/list'}?${qs.toString()}`;
            const res = await fetch(url);
            const json = await res.json();
            if (json?.ok) {
              const nextItems: Product[] = Array.isArray(json.data) ? json.data : [];
              const metadata = json.metadata ?? null;
              const filteredNext = filterProducts(nextItems);
              setProducts((p) => p.concat(filteredNext));
              setPage(next);
              const nextHas = typeof metadata?.has_next_page === 'boolean' ? metadata.has_next_page : nextItems.length >= per_page;
              setHasNext(Boolean(nextHas));
            } else {
              setHasNext(false);
            }
          } catch (e) {
            console.error('ProductInfiniteList fetch error', e);
            setHasNext(false);
          } finally {
            setLoading(false);
          }
        })();
      },
      // root is the viewport; rootMargin set so loading triggers a bit earlier
      { root: rootEl, rootMargin: '300px', threshold: 0.1 },
    );

    observer.observe(sentinelEl);
    return () => observer.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sentinelRef.current, page, hasNext, loading, baseQs, per_page]);

  return (
    <Box>
  <ProductList products={products} />
  <Box ref={sentinelRef} sx={{ width: '100%', display: 'flex', justifyContent: 'center' }}>
        {loading ? (
          <CircularProgress size={24} />
        ) : hasNext ? (
          <Box sx={{ height: 24 }} />
        ) : (
          <Box sx={{ color: 'text.secondary', textAlign: 'center' }}>No more products</Box>
        )}
      </Box>
    </Box>
  );
}
