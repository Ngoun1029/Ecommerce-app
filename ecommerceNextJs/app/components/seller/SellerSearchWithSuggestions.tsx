"use client";

import React from 'react';
import SearchBarWithSuggestions from './SearchBarWithSuggestions';
import { getSellerProductsClient } from '@/services/client/sellerClient';
import type { Product } from '@/types/Product';
import ProductDetailDialog from '@/app/components/seller/ProductDetailDialog';

export default function SellerSearchWithSuggestions() {
  const [detailId, setDetailId] = React.useState<number | string | null>(null);
  const [open, setOpen] = React.useState(false);

  // fetch suggestions by loading a small page of products then filtering client-side
  const fetchSuggestions = async (q: string): Promise<Product[]> => {
    try {
      const list = await getSellerProductsClient(1, 50);
      if (!q) return [];
      const low = q.toLowerCase();
      const filtered = (list as any[])
        .filter((p) => (String(p?.name || '')).toLowerCase().includes(low))
        .slice(0, 8);
      return filtered as Product[];
    } catch (err) {
      console.error('Suggestion fetch failed', err);
      return [];
    }
  };

  const onSelect = (p: Product) => {
    // Open product detail dialog without changing table or navigation
    if (p && p.id != null) {
      setDetailId(p.id);
      setOpen(true);
    }
  };

  // When user presses Enter in the suggestion input, try to find the best match and open detail
  const onSearch = async (q: string) => {
    if (!q || q.trim().length < 1) return;
    try {
      const list = await fetchSuggestions(q);
      const first = list[0];
      if (first && first.id != null) {
        setDetailId(first.id);
        setOpen(true);
      } else {
        // no detail found; nothing to do — keep table unaffected
        console.debug('No suggestion match for', q);
      }
    } catch (err) {
      console.error('onSearch failed', err);
    }
  };

  return (
    <div style={{ marginBottom: 12 }}>
      <SearchBarWithSuggestions<Product>
        placeholder="Search your products..."
        fetchSuggestions={fetchSuggestions}
        getOptionLabel={(p) => p.name || ''}
        onSelect={onSelect}
        onSearch={onSearch}
      />

      <ProductDetailDialog id={detailId} open={open} onClose={() => setOpen(false)} />
    </div>
  );
}
