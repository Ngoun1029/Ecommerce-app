import React from 'react';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import CircularProgress from '@mui/material/CircularProgress';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';
import AreaChart from '@/components/seller/AreaChart';
import { getSellerOrderGraph } from '@/services/sellers/Orders';

export default function OrderAnalyticsChart() {
  const [points, setPoints] = React.useState<number[]>([]);
  const [loading, setLoading] = React.useState(true);
  React.useEffect(() => {
    getSellerOrderGraph()
      .then((graph) => {
        const series = Array.isArray((graph as any)?.daily) && (graph as any).daily.length
          ? (graph as any).daily
          : Array.isArray((graph as any)?.weekly) && (graph as any).weekly.length
            ? (graph as any).weekly
            : Array.isArray((graph as any)?.monthly) && (graph as any).monthly.length
              ? (graph as any).monthly
              : [];
        const values: number[] = series.map((p: any) =>
          typeof p?.order_count === 'number'
            ? p.order_count
            : p?.revenue != null
              ? Number.parseFloat(String(p.revenue)) || 0
              : 0,
        );
        setPoints(values);
      })
      .finally(() => setLoading(false));
  }, []);
  return (
    <Card sx={{ mb: 3, borderRadius: 3, boxShadow: '0 4px 16px rgba(99,102,241,0.08)' }}>
      <CardContent>
        <Typography variant="h6" fontWeight={800} sx={{ mb: 1, color: '#23234a' }}>
          Order Analytics
        </Typography>
        {loading ? (
          <Box
            sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: 120 }}
          >
            <CircularProgress />
          </Box>
        ) : points.length ? (
          <AreaChart points={points} color="#6366f1" />
        ) : (
          <Typography color="text.secondary">No order analytics data yet.</Typography>
        )}
      </CardContent>
    </Card>
  );
}
