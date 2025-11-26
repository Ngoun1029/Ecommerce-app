"use client";

import React from 'react';
import SearchBarWithSuggestions from './SearchBarWithSuggestions';
import { getSellerOrdersClient } from '@/services/client/sellerClient';
import SellerOrderDetailDialog from './SellerOrderDetailDialog';

export default function SellerOrderSearchWithSuggestions() {
  const [detailId, setDetailId] = React.useState<number | string | null>(null);
  const [open, setOpen] = React.useState(false);

  // Client-side fetch+filter: fetch a small page once and filter locally for snappy UX.
  const fetchSuggestions = async (q: string) => {
    try {
      if (!q) return [];
      const list = await getSellerOrdersClient(1, 50);
      // eslint-disable-next-line no-console
      console.debug('[SellerOrderSearch] fetched page count:', Array.isArray(list) ? list.length : 0);
      const normalize = (s: any) =>
        (String(s || '')
          .normalize ? String(s || '').normalize('NFD').replace(/\p{Diacritic}/gu, '') : String(s || ''))
          .toLowerCase();

      const filtered = (Array.isArray(list) ? list : [])
        .filter((it: any) => {
          const order = it?.order ?? it;
          const buyerName = (order?.buyer?.user?.full_name || order?.buyer?.full_name || it?.buyer_name || '') + '';
          const productName = (it?.product && (it.product.name || it.product.title)) || '';
          const orderNo = (order?.order_no || '') + '';
          const idStr = String(it?.id ?? order?.id ?? it?.order_id ?? '');
          const catName = (it?.product?.category?.name) || '';
          const searchable = `${buyerName} ${productName} ${orderNo} ${idStr} ${catName}`;
          return normalize(searchable).includes(normalize(q));
        })
        .slice(0, 8)
        .map((it: any) => {
          const order = it?.order ?? it;
          const id = Number(it?.id ?? order?.id ?? it?.order_item_id ?? it?.order_id ?? 0);
          const label = order?.order_no ? `#${order.order_no}` : `Order #${id}`;
          const product = it?.product ?? {};
          const img = product?.image && typeof product.image === 'object' ? Object.values(product.image)[0] : product?.image;
          return { ...it, id, label, image: img, product: { name: product?.name || product?.title || '', category: { name: product?.category?.name || '' } }, buyer_name: (order?.buyer?.user?.full_name || order?.buyer?.full_name || it?.buyer_name || '') };
        });
      return filtered;
    } catch (err) {
      console.error('Order suggestion fetch failed', err);
      return [];
    }
  };

  const onSelect = (item: any) => {
    if (item && (item.id || item.order_id)) {
      const id = Number(item.id ?? item.order_item_id ?? item.order_id);
      setDetailId(id);
      setOpen(true);
    }
  };

  const onSearch = async (q: string) => {
    if (!q || q.trim().length < 1) return;
    const list = await fetchSuggestions(q);
    const first = list[0];
    if (first && (first.id || first.order_id)) {
      onSelect(first);
    } else {
      console.debug('No suggestion match for', q);
    }
  };

  return (
    <div style={{ marginBottom: 12 }}>
      <SearchBarWithSuggestions<any>
        placeholder="Search your orders..."
        fetchSuggestions={fetchSuggestions}
        getOptionLabel={(o) => o.product.name || ''}
        onSelect={onSelect}
        onSearch={onSearch}
      />

      <SellerOrderDetailDialog orderId={detailId ? Number(detailId) : undefined} open={open} onClose={() => setOpen(false)} />
    </div>
  );
}
