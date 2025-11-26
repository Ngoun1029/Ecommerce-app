import React from 'react';
import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import Stack from '@mui/material/Stack';

export interface AccountStats {
  allOrders: number;
  awaitingPayments: number;
  awaitingShipment: number;
  awaitingDelivery: number;
}

export default function AccountStatsCards({ stats }: { stats: AccountStats }) {
  const items = [
    { label: 'All Orders', value: stats.allOrders, color: 'primary.main' },
    { label: 'Awaiting Payments', value: stats.awaitingPayments, color: 'warning.main' },
    { label: 'Awaiting Shipment', value: stats.awaitingShipment, color: 'info.main' },
    { label: 'Awaiting Delivery', value: stats.awaitingDelivery, color: 'success.main' },
  ];

  return (
    <Box
      sx={{
        display: {xs: 'grid', md: 'grid' },
        gridTemplateColumns: { xs: 'repeat(2, 1fr)', md: 'repeat(4, 1fr)' },
        gap: 2,
      }}
    >
      {items.map((it) => (
        <Paper
          key={it.label}
          sx={{
            height: 100,
            p: 2,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            borderRadius: 3,
            boxShadow: 3,
            transition: '0.3s all',
            '&:hover': { boxShadow: 6, transform: 'translateY(-2px)' },
            bgcolor: 'background.paper',
          }}
        >
          <Typography
            variant="h4"
            fontWeight={800}
            sx={{
              color: it.color,

            }}
          >
            {String(it.value).padStart(2, '0')}
          </Typography>
          <Typography
            variant="body2"
            color="text.secondary"
            sx={{ textAlign: 'center' }}
          >
            {it.label}
          </Typography>
        </Paper>
      ))}
    </Box>
  );
}
