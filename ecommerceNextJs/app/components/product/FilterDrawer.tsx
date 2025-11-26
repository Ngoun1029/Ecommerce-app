'use client';

import React, { useEffect, useState } from 'react';
import Drawer from '@mui/material/Drawer';
import Button from '@mui/material/Button';
import Box from '@mui/material/Box';
import IconButton from '@mui/material/IconButton';
import TextField from '@mui/material/TextField';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import CloseIcon from '@mui/icons-material/Close';
import { useRouter, useSearchParams } from 'next/navigation';

export default function FilterDrawer() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [open, setOpen] = useState(false);

  const [search, setSearch] = useState('');
  const [category_id, setCategoryId] = useState('');
  const [min_price, setMinPrice] = useState('');
  const [max_price, setMaxPrice] = useState('');

  useEffect(() => {
    if (!searchParams) return;
    setSearch((searchParams.get('search') as string) || '');
    setCategoryId((searchParams.get('category_id') as string) || '');
    setMinPrice((searchParams.get('min_price') as string) || '');
    setMaxPrice((searchParams.get('max_price') as string) || '');
  }, [searchParams]);

  function applyFilters() {
    const qs = new URLSearchParams();
    if (search) qs.set('search', search);
    if (category_id) qs.set('category_id', category_id);
    if (min_price) qs.set('min_price', min_price);
    if (max_price) qs.set('max_price', max_price);
    qs.set('page', '1');
    const url = `/products?${qs.toString()}`;
    setOpen(false);
    // push to update server-side rendering
    router.push(url);
  }

  function clearFilters() {
    setSearch('');
    setCategoryId('');
    setMinPrice('');
    setMaxPrice('');
    setOpen(false);
    router.push('/products');
  }

  return (
    <>
      <Box sx={{ display: { xs: 'flex', md: 'none' }, justifyContent: 'flex-start', mb: 1 }}>
        <Button variant="outlined" onClick={() => setOpen(true)} aria-label="Open filters">Filters</Button>
      </Box>

      <Drawer anchor="right" open={open} onClose={() => setOpen(false)} PaperProps={{ sx: { width: { xs: '100%', sm: 380 } } }}>
        <Box sx={{ p: 2, height: '100%', display: 'flex', flexDirection: 'column' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
            <Typography variant="h6">Filters</Typography>
            <IconButton onClick={() => setOpen(false)} aria-label="Close filters">
              <CloseIcon />
            </IconButton>
          </Box>

          <Stack spacing={2} sx={{ flex: '0 0 auto' }}>
            <TextField label="Search" value={search} onChange={(e) => setSearch(e.target.value)} fullWidth />
            <TextField label="Category ID" value={category_id} onChange={(e) => setCategoryId(e.target.value)} fullWidth />
            <Box sx={{ display: 'flex', gap: 1 }}>
              <TextField label="Min price" type="number" value={min_price} onChange={(e) => setMinPrice(e.target.value)} fullWidth />
              <TextField label="Max price" type="number" value={max_price} onChange={(e) => setMaxPrice(e.target.value)} fullWidth />
            </Box>
          </Stack>

          <Box sx={{ mt: 'auto', display: 'flex', gap: 1 }}> 
            <Button variant="contained" onClick={applyFilters} fullWidth>Apply</Button>
            <Button variant="outlined" onClick={clearFilters} fullWidth>Clear</Button>
          </Box>
        </Box>
      </Drawer>
    </>
  );
}
