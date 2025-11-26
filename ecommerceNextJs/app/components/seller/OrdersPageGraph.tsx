'use client';
import React from 'react';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import CircularProgress from '@mui/material/CircularProgress';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';
import AreaChart from '@/components/seller/AreaChart';
import { getSellerOrderGraph, getSellerOrderGraphFromItems } from '@/services/sellers/Orders';

export default function OrdersPageGraph() {
  const [points, setPoints] = React.useState<number[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    let mounted = true;
    const run = async () => {
      try {
        const data = await getSellerOrderGraph();
        let arr: number[] = Array.isArray(data)
          ? data.map((v: any) => (typeof v === 'number' ? v : Number(v?.value ?? v) || 0))
          : [];
        if (!arr.length) {
          // Fallback to quick aggregation over order-items
          arr = await getSellerOrderGraphFromItems();
        }
        if (mounted) setPoints(arr);
      } catch (e: any) {
        setError(String(e?.message || e));
      } finally {
        if (mounted) setLoading(false);
      }
    };
    run();
    return () => {
      mounted = false;
    };
  }, []);

  return (
    <Card sx={{ mb: 2, borderRadius: 3, boxShadow: '0 4px 16px rgba(99,102,241,0.08)' }}>
      <CardContent>
        <Typography variant="h6" fontWeight={800} sx={{ mb: 1, color: '#23234a' }}>
          Orders graph
        </Typography>
        {loading ? (
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: 120 }}>
            <CircularProgress />
          </Box>
        ) : error ? (
          <Typography color="error">{error}</Typography>
        ) : points.length ? (
          <AreaChart points={points} color="#6366f1" />
        ) : (
          <Typography color="text.secondary">No graph data available.</Typography>
        )}
      </CardContent>
    </Card>
  );
}
