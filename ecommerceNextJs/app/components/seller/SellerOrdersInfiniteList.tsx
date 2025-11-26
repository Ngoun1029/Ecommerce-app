"use client";
import React from 'react';
import Box from '@mui/material/Box';
import CircularProgress from '@mui/material/CircularProgress';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import SellerOrderItemsTable from './SellerOrderItemsTable';
import { getSellerOrdersPageClient } from '@/services/client/sellerClient';
import type { Metadata } from '@/types/sellers/MetaData';

export interface SellerOrdersInfiniteListProps {
  initialItems: any[];
  initialPage: number;
  perPage: number;
  initialMetadata?: Metadata | null;
}

export default function SellerOrdersInfiniteList({
  initialItems,
  initialPage,
  perPage,
  initialMetadata,
}: SellerOrdersInfiniteListProps) {
  const [items, setItems] = React.useState<any[]>(() => Array.isArray(initialItems) ? initialItems : []);
  const [page, setPage] = React.useState<number>(Math.max(1, Number(initialPage || 1)));
  const [hasNext, setHasNext] = React.useState<boolean>(() => {
    if (initialMetadata && typeof initialMetadata.has_next_page === 'boolean') return initialMetadata.has_next_page;
    return (Array.isArray(initialItems) ? initialItems.length : 0) >= perPage;
  });
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const sentinelRef = React.useRef<HTMLDivElement | null>(null);
  const containerRef = React.useRef<HTMLDivElement | null>(null);
  const inFlight = React.useRef<AbortController | null>(null);

  const loadMore = React.useCallback(async () => {
    if (loading || !hasNext) return;
    setLoading(true);
    setError(null);
    inFlight.current?.abort();
    const ac = new AbortController();
    inFlight.current = ac;
    try {
      const nextPage = page + 1;
      const { items: newItems, metadata } = await getSellerOrdersPageClient({ page: nextPage, per_page: perPage, signal: ac.signal });
      setItems((prev) => prev.concat(newItems || []));
      setPage(nextPage);
      const nextHas = typeof metadata?.has_next_page === 'boolean' ? metadata.has_next_page : (Array.isArray(newItems) && newItems.length >= perPage);
      setHasNext(nextHas);
    } catch (e: any) {
      setError(e?.message || 'Failed to load more');
    } finally {
      setLoading(false);
    }
  }, [page, perPage, loading, hasNext]);

  // IntersectionObserver to auto-load when reaching the bottom
  React.useEffect(() => {
    if (!sentinelRef.current) return;
    const el = sentinelRef.current;
    const rootEl = containerRef.current ?? null;
    const observer = new IntersectionObserver((entries) => {
      const first = entries[0];
      if (first && first.isIntersecting) {
        // Avoid spamming: only trigger when not already loading
        if (!loading && hasNext) loadMore();
      }
    }, { root: rootEl, rootMargin: '200px', threshold: 0 });
    observer.observe(el);
    return () => observer.disconnect();
  }, [loadMore, loading, hasNext]);

  // Cleanup any in-flight request on unmount
  React.useEffect(() => () => {
    inFlight.current?.abort();
  }, []);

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
        <SellerOrderItemsTable items={items} />

        {/* Sentinel for intersection observer inside the scrollable container */}
        <Box ref={sentinelRef} sx={{ display: 'flex', justifyContent: 'center', py: 2 }}>
          {loading ? (
            <CircularProgress size={20} />
          ) : !hasNext ? (
            <Typography variant="body2" color="text.secondary">End of list</Typography>
          ) : (
            <Box sx={{ height: 24 }} />
          )}
        </Box>
      </Box>

      {/* Error/Retry area outside the scroll container */}
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 1 }}>
        {!loading && error && (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Typography variant="body2" color="error">{error}</Typography>
            <Button size="small" onClick={loadMore}>Retry</Button>
          </Box>
        )}
      </Box>
    </Box>
  );
}
