"use client";
import React from 'react';
import { useParams, useRouter } from 'next/navigation';
import SellerOrderDetailDialog from '@/app/components/seller/SellerOrderDetailDialog';

export default function SellerOrderDetailModalPage() {
  const params = useParams() as { id?: string };
  const router = useRouter();
  const idStr = params?.id ?? '';
  const idNum = Number(idStr);
  const [open, setOpen] = React.useState(true);

  const handleClose = () => {
    setOpen(false);
    // Go back to the list, preserving history
    setTimeout(() => router.back(), 0);
  };

  return (
    <SellerOrderDetailDialog
      open={open}
      orderId={Number.isFinite(idNum) ? idNum : undefined}
      onClose={handleClose}
    />
  );
}

