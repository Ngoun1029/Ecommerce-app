'use client';
import React from 'react';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Typography from '@mui/material/Typography';

type DashboardLike = {
  totals?: { products?: number; orders?: number; revenue?: string | number };
  daily?: { orders?: number; revenue?: string | number };
  weekly?: { orders?: number; revenue?: string | number };
};

const gradients = [
  'linear-gradient(135deg, #a5b4fc 0%, #6366f1 100%)',
  'linear-gradient(135deg, #a5b4fc 0%, #a5b4fc 100%)',
  'linear-gradient(135deg, #a5b4fc 0%, #a5b4fc 100%)',
  'linear-gradient(135deg, #a5b4fc 0%, #a5b4fc 100%)',
];

export default function DashboardStats({ data }: { data: DashboardLike }) {
  const totals = data?.totals || {};
  const daily = data?.daily || {};
  const weekly = data?.weekly || {};

  const fmtMoney = (v: unknown) => {
    const n = typeof v === 'string' ? Number(v) : (v as number) ?? 0;
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(
      Number.isFinite(n) ? n : 0,
    );
  };

  const items = [
    { label: 'Total Revenue', value: fmtMoney(totals.revenue) },
    { label: 'Total Orders', value: totals.orders ?? 0 },
    { label: 'Total Products', value: totals.products ?? 0 },
    { label: 'Weekly Revenue', value: fmtMoney(weekly.revenue) },
  ];

  return (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', md: 'repeat(4, 1fr)' },
        gap: 2,
      }}
    >
      {items.map((it, idx) => (
        <Card
          key={it.label}
          sx={{
            background: gradients[idx % gradients.length],
            color: '#fff',
            borderRadius: 4,
            boxShadow: '0 8px 24px rgba(99,102,241,0.10)',
            transition: 'transform 0.2s',
            '&:hover': {
              transform: 'translateY(-4px)',
              boxShadow: '0 12px 32px rgba(99,102,241,0.16)',
            },
          }}
        >
          <CardContent>
            <Typography variant="body2" sx={{ opacity: 0.85 }}>
              {it.label}
            </Typography>
            <Typography variant="h5" fontWeight={900} sx={{ mt: 1 }}>
              {String(it.value)}
            </Typography>
          </CardContent>
        </Card>
      ))}
    </Box>
  );
}
