import React from 'react';
import { Box, Typography, Paper } from '@mui/material';

const items = [
  { title: 'FREE AND FAST DELIVERY', text: 'Free delivery for all orders over $140' },
  { title: '24/7 CUSTOMER SERVICE', text: 'Friendly 24/7 customer support' },
  { title: 'MONEY BACK GUARANTEE', text: 'We return money within 30 days' },
];

export default function FeaturesRow() {
  return (
    <Box sx={{ my: 8 }}>
      <Box display="grid" gridTemplateColumns={{ xs: '1fr', md: 'repeat(3,1fr)' }} gap={3}>
        {items.map((it) => (
          <Paper
            key={it.title}
            variant="outlined"
            sx={{ p: 3, textAlign: 'center', borderRadius: 3 }}
          >
            <Typography variant="subtitle1" fontWeight={800}>
              {it.title}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {it.text}
            </Typography>
          </Paper>
        ))}
      </Box>
    </Box>
  );
}
