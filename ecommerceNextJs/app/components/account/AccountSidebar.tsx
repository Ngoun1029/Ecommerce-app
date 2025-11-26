import React from 'react';
import { getBuyerOrders, listAddresses } from '@/services/buyer';
import AccountSidebarClient from '@/components/account/AccountSidebarClient';
import { getMe } from '@/services/auth';

export default async function AccountSidebar() {
  // We can read minimal user info from our /api/me by cookies, but here we only need counts + avatar/name are in client hook.
  // Counts: orders, addresses; wishlist, tickets, payment methods are TBD (show when available)
  const [ordersRes, addressesRes, profile] = await Promise.all([
    getBuyerOrders(1, 200),
    listAddresses(),
    getMe().catch(() => null)
  ]);
  const ordersTotal = ordersRes.orders?.length ?? 0;
  const hasDataArray = (v: unknown): v is { data: unknown[] } =>
    typeof v === 'object' && v !== null && Array.isArray((v as { data?: unknown }).data);
  const addressesList = hasDataArray(addressesRes)
    ? addressesRes.data
    : Array.isArray(addressesRes)
      ? addressesRes
      : [];
  const addressesCount = Array.isArray(addressesList) ? addressesList.length : 0;
  // Compute a basic Profile Info completeness count (non-empty fields)
  const fields = [profile?.name, profile?.email, profile?.avatar_url];
  const profileInfo = fields.reduce((acc, v) => acc + (v ? 1 : 0), 0);
  const counts = {
    orders: Number.isFinite(ordersTotal) ? ordersTotal : 0,
    wishlist: undefined,
    tickets: undefined,
    profileInfo,
    addresses: addressesCount,
    paymentMethods: undefined,
  };
  // Defer user display to client hook as before
  return <AccountSidebarClient counts={counts} />;
}
