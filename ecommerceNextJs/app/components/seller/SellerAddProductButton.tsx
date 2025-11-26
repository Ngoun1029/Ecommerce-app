"use client";

import React, { useState } from 'react';
import Button from '@mui/material/Button';
import ProductAddDialog from '@/app/components/seller/ProductAddDialog';

export default function SellerAddProductButton() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button
        onClick={() => setOpen(true)}
        variant="contained"
        sx={{
          bgcolor: '#6366f1',
          color: '#fff',
          fontWeight: 700,
          borderRadius: 2,
          px: 3,
          boxShadow: '0 2px 16px 0 #6366f1a0',
          '&:hover': { bgcolor: '#5A4BE0' },
        }}
      >
        Add New Product
      </Button>

      <ProductAddDialog open={open} onClose={() => setOpen(false)} onSuccess={() => setOpen(false)} />
    </>
  );
}
