import React from 'react';
import { Box, Typography, Button } from '@mui/material';
import Link from 'next/link';

export default function PromoJumbotron() {
  return (
    <Box
      sx={{
        my: 6,
        borderRadius: 3,
        p: { xs: 3, md: 6 },
        bgcolor: '#111',
        color: '#fff',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 4,
        minHeight: 240,
      }}
    >
      <Box>
        <Typography variant="overline" sx={{ color: '#0f0' }}>
          Categories
        </Typography>
        <Typography variant="h4" fontWeight={800} sx={{ my: 1 }}>
          Enhance Your Music Experience
        </Typography>
        <Box sx={{ display: 'flex', gap: 2, mt: 2 }}>
          <Button component={Link} href="/products" variant="contained" color="success">
            Buy Now!
          </Button>
        </Box>
      </Box>
      <Box flex={1} />
    </Box>
  );
}
