"use client";

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';
import { ProductAddDialog } from '@/components/seller';

export default function NewProductPage() {
  const router = useRouter();
  const [open, setOpen] = useState(true);

  useEffect(() => {
    // Ensure dialog is open when page mounts
    setOpen(true);
  }, []);

  const handleClose = () => {
    setOpen(false);
    router.push('/seller/products');
  };

  return (
    <Box>
      <Typography variant="h5" fontWeight={800} sx={{ mb: 2 }}>
        Add New Product
      </Typography>
      <ProductAddDialog open={open} onClose={handleClose} onSuccess={handleClose} />
    </Box>
  );
}
