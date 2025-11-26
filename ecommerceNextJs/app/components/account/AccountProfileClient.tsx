'use client';
import React, { useState } from 'react';
import Box from '@mui/material/Box';
import { AccountHeader } from '@/components/account';
import { ProfileHeaderCard, AccountStatsCards, ProfileInfoRow } from '@/components/account';
import EditProfileDialogButton from '@/components/account/EditProfileDialogButton';
import { AvatarUploadDialog } from '@/components/account';
import { useRouter } from 'next/navigation';
import { uploadProfileImage as clientUploadProfileImage } from '@/services/client/profileImageClient';
import { Order } from '@/types/Order';
import { Address } from '@/types/Address';
import AccountOrdersList from './AccountOrdersList';
import RequestAsSeller from '../buyer/RequestAsSeller';

type Props = {
  initialProfile: any;
  stats: any;
  initialOrders?: Order[];
  initialOrdersMeta?: any;
  initialAddresses?: Address[];
};

export default function AccountProfileClient({
  initialProfile,
  stats,
  initialOrders,
  initialOrdersMeta,
  initialAddresses,
}: Props) {
  const [profile, setProfile] = useState<any>(initialProfile);
  const [addresses, setAddresses] = useState<any[]>(
    Array.isArray(initialAddresses)
      ? (initialAddresses as any[])
      : Array.isArray(initialProfile?.addresses)
        ? (initialProfile.addresses as any[])
        : [],
  );
  const router = useRouter();

  const fetchProfile = React.useCallback(async () => {
    try {
      const res = await fetch('/api/account/profile', { cache: 'no-store' });
      return await res.json();
    } catch {
      return profile;
    }
  }, [profile]);

  // hydrate addresses
  React.useEffect(() => {
    let ignore = false;
    (async () => {
      try {
        if (!Array.isArray(addresses) || addresses.length === 0) {
          const res = await fetch('/api/auth/addresses', { cache: 'no-store' });
          const json = await res.json().catch(() => null);
          const addrs = (json && (json.addresses || json.data)) || [];
          if (!ignore && Array.isArray(addrs) && addrs.length) setAddresses(addrs as any[]);
        }
      } catch {}
    })();
    return () => {
      ignore = true;
    };
  }, [addresses]);

  return (
    <Box sx={{ display: { xs: 'block', md: 'grid' }, width: '100%', mb:2 }}>
      <AccountHeader
        title="My Profile"
        description="Manage your personal information and contact details."
        crumbs={[{ label: 'Account', href: '/account' }, { label: 'Profile' }]}
        action={
          <EditProfileDialogButton
            initial={profile}
            onSave={async (p) => {
              try {
                const res = await fetch('/api/account/profile', {
                  method: 'PATCH',
                  headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
                  body: JSON.stringify(p),
                });
                const json = await res.json().catch(() => ({ ok: false }));
                if (json.ok) {
                  const refreshed = await fetchProfile();
                  if (refreshed) setProfile(refreshed);
                  router.refresh();
                  return true;
                }
                return false;
              } catch {
                return false;
              }
            }}
          />
        }
      />

      {/* Profile & Stats: responsive layout */}
      <Box
        sx={{
          display: { xs: 'block' },
          gridTemplateColumns: { xs: '1fr', lg: '2fr 1fr' },
          gap: 2,
          mb: 2,
        }}
      >
        {/* Left column: Profile */}
        <Box sx={{ width:'100%',  display: { xs: 'block', md: 'flex' }, flexDirection: 'row', gap: 2 }}>
          <Box sx={{flex: 1, my: { xs: 2, md: 0 }}}>
            <ProfileHeaderCard
              name={profile?.user?.name}
              email={profile?.user?.email}
              avatarUrl={profile?.user?.image || profile?.user?.avatar_url}
              avatarNode={
                <AvatarUploadDialog
                  currentUrl={profile?.user?.image || profile?.user?.avatar_url}
                  onUpload={async (formData: FormData) => {
                    const result = await clientUploadProfileImage(formData);
                    if (!result?.ok) throw new Error((result as any)?.message || 'Upload failed');
                    const refreshed = await fetchProfile();
                    if (refreshed) {
                      setProfile(refreshed);
                      if (Array.isArray((refreshed as any)?.addresses))
                        setAddresses((refreshed as any).addresses as any[]);
                    }
                    router.refresh();
                  }}
                />
              }
            />
          </Box>
          <Box sx={{flex: 1}}>
            <AccountStatsCards stats={stats} />
          </Box>
        </Box>
      </Box>

      {/* Profile Info */}
      <ProfileInfoRow
        name={profile?.user?.name}
        firstName={(profile?.user?.name || '').split(' ', 2)[0] ?? ''}
        lastName={(profile?.user?.name || '').split(' ', 2)[1] ?? ''}
        email={profile?.user?.email}
        phone={profile?.user?.phone || (profile as any)?.phone}
        birthDate={profile?.user?.dob || (profile as any)?.birth_date}
        gender={(profile as any)?.gender || profile?.user?.gender}
        address={Array.isArray(addresses) && addresses.length ? addresses[0] : undefined}
        addresses={Array.isArray(addresses) ? addresses : undefined}
      />

      {/* Orders list */}
      <AccountOrdersList
        initialOrders={
          Array.isArray(initialOrders as Order[]) ? (initialOrders as Order[]) : undefined
        }
        initialTotal={
          typeof (initialOrdersMeta as any)?.total === 'number'
            ? (initialOrdersMeta as any).total
            : undefined
        }
      />
    </Box>
  );
}
