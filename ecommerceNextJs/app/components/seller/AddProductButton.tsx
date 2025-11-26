"use client";

import React from 'react';
import Button from '@mui/material/Button';
import { useRouter } from 'next/navigation';
import ProductAddDialog from '@/app/components/seller/ProductAddDialog';

export default function AddProductButton() {
  const [open, setOpen] = React.useState(false);
  const router = useRouter();

  return (
    <>
      <Button onClick={() => setOpen(true)} variant="contained">
        Add Product
      </Button>
      <ProductAddDialog
        open={open}
        onClose={() => setOpen(false)}
        onSuccess={() => {
          setOpen(false);
          router.refresh();
        }}
      />
    </>
  );
}
