import React from 'react';
import { getBuyerOrders, listAddresses } from '@/services/buyer';
import { getMe } from '@/services/auth';
import AccountProfileClient from '@/components/account/AccountProfileClient';

export default async function AccountProfilePage() {
  // Fetch authenticated user directly from backend
  const [ meUser ] = await Promise.all([
    getMe().catch(() => null),
  ]);
  // Fetch user addresses from backend
  const userAddresses = await listAddresses();

  // Merge normalized user from getMe() into profile.user to ensure name/email/avatar are always present
  const baseProfile: any = { user: { id: 0, name: '', email: '' }, addresses: [] } as any;
  const mergedUser = (() => {
    try {
      const m: any = meUser ?? {};
      // Prefer fields from backend profile, but fill missing from meUser
      return {
        ...m,
        // Ensure common aliases are preserved
        avatar_url: m?.avatar_url ?? m?.image,
        image: m?.image ?? m?.avatar_url,
        name: m?.name,
        email: m?.email,
        id: m?.id ?? 0,
      };
    } catch {
      return baseProfile?.user ?? meUser ?? { id: 0, name: '', email: '' };
    }
  })();
  const profile = { ...(baseProfile || {}), user: mergedUser, addresses: Array.isArray(userAddresses) ? userAddresses : [] } as any;

  // Orders are optional; fetch best-effort (service already suppresses errors)
  const { orders = [], metadata } = await getBuyerOrders(1, 200);
  


  // Compute stats from orders
  const allOrders = Array.isArray(orders) ? orders.length : 0;
  const awaitingPayments = Array.isArray(orders)
    ? orders.filter((o: any) => o.status === 'pending' || o.status === 'unpaid').length
    : 0;
  const awaitingShipment = Array.isArray(orders) ? orders.filter((o: any) => o.status === 'paid').length : 0;
  const awaitingDelivery = Array.isArray(orders) ? orders.filter((o: any) => o.status === 'shipped').length : 0;
  const stats = { allOrders, awaitingPayments, awaitingShipment, awaitingDelivery };
 

  return (
    // Render a small client wrapper that hosts client-only callbacks (avatar upload, edit dialog)
    <AccountProfileClient initialProfile={profile} stats={stats} initialOrders={orders} initialOrdersMeta={metadata} />
  );
}
