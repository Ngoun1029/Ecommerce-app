import React from 'react';
import { getBuyerProfile } from '@/services/buyer';
import AccountAddressesClient from '@/components/account/AccountAddressesClient';

export default async function AccountAddressesPage() {
  // Server component: fetch addresses using the server-side service helper
  const profile = (await getBuyerProfile()) || ({ user: { id: 0, name: '', email: '' }, addresses: [] } as any);
  const addresses = Array.isArray(profile?.addresses) ? profile.addresses : [];

  return <AccountAddressesClient initialAddresses={addresses} />;
}
