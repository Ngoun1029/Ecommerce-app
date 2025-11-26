"use client";
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import CircularProgress from '@mui/material/CircularProgress';
import OrdersTable from '@/components/account/OrdersTable';
import { listOrders } from '@/services/client/ordersClient';

const PAGE_SIZE = 5;

export default function AccountOrdersList({
  initialOrders,
  initialTotal,
  pageSize = PAGE_SIZE,
}: { initialOrders?: any[]; initialTotal?: number; pageSize?: number }) {
  const [orders, setOrders] = useState<any[]>(Array.isArray(initialOrders) ? initialOrders : []);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState<number>(typeof initialTotal === 'number' ? initialTotal : (Array.isArray(initialOrders) ? initialOrders.length : 0));
  const [loading, setLoading] = useState<boolean>(!Array.isArray(initialOrders));
  const [loadingMore, setLoadingMore] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const sentinelRef = useRef<HTMLDivElement | null>(null);
  const observerRef = useRef<IntersectionObserver | null>(null);

  console.log('Fetched orders for profile page from total:', total);

  const hasNext = useMemo(() => {
    // Prefer metadata flags if present; otherwise infer from total
    // Note: total is the server-reported total records when available
    if (total && orders.length < total) return true;
    // Fallback: if we fetched a full page, assume more until proven otherwise
    return orders.length > 0 && orders.length % pageSize === 0;
  }, [orders.length, pageSize, total]);

  const loadPage = useCallback(async (p: number, append = false) => {
    if (append) setLoadingMore(true); else setLoading(true);
    setError(null);
    try {
      const { orders: fetched, metadata } = await listOrders(p, pageSize);
      const arr = Array.isArray(fetched) ? fetched : [];
      const meta = metadata || {} as any;
      const totalCount = meta?.total || meta?.total_count || meta?.totalRecords || undefined;
      if (typeof totalCount === 'number') setTotal(Number(totalCount));
      setPage(p);
      setOrders(prev => append ? [...prev, ...arr] : arr);
    } catch (err: any) {
      setError(err?.message || 'Failed to load orders');
      if (!append) {
        setOrders([]);
        setTotal(0);
      }
    } finally {
      if (append) setLoadingMore(false); else setLoading(false);
    }
  }, [pageSize]);

  // initial load
  useEffect(() => { loadPage(1, false); }, [loadPage]);

  // Infinite scroll observer
  useEffect(() => {
    if (!sentinelRef.current) return;
    if (observerRef.current) observerRef.current.disconnect();
    observerRef.current = new IntersectionObserver((entries) => {
      const entry = entries[0];
      if (entry.isIntersecting && !loading && !loadingMore && hasNext) {
        const next = (page || 1) + 1;
        loadPage(next, true);
      }
    });
    observerRef.current.observe(sentinelRef.current);
    return () => { observerRef.current?.disconnect(); };
  }, [hasNext, loading, loadingMore, page, loadPage]);

  return (
    <Box sx={{ mt: 3 }}>
      <Typography variant="h6" sx={{ mb: 1 }}>Recent Orders</Typography>
      {error && <Typography color="error" variant="body2" sx={{ mb: 1 }}>{error}</Typography>}
      <OrdersTable orders={orders} />
      {loading && (
        <Box sx={{ py: 2, display: 'flex', justifyContent: 'center' }}>
          <CircularProgress size={24} />
        </Box>
      )}
      {/* Sentinel for infinite scroll */}
      <Box ref={sentinelRef} sx={{ height: 1 }} />
      {loadingMore && (
        <Box sx={{ py: 2, display: 'flex', justifyContent: 'center' }}>
          <CircularProgress size={22} />
        </Box>
      )}
      {!hasNext && orders.length > 0 && (
        <Typography variant="caption" color="text.secondary" sx={{ display: 'block', textAlign: 'center', py: 1 }}>
          Youve reached the end
        </Typography>
      )}
    </Box>
  );
}
