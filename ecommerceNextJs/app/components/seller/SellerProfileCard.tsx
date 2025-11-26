"use client";
import React from 'react';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Typography from '@mui/material/Typography';
import AvatarUploadDialog from '@/components/account/AvatarUploadDialog';
import { uploadProfileImage as clientUploadProfileImage } from '@/services/client/profileImageClient';
import EditProfileDialogButton from '@/components/account/EditProfileDialogButton';
import { patchProfile } from '@/services/client/accountClient';
import { useMe } from '@/hooks/useMe';
import { normalizeImageUrl } from '@/lib/media';

export default function SellerProfileCard() {
  const { user, refresh } = useMe();

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const u: any = user ?? {};
  const name = String(u?.name ?? u?.full_name ?? u?.email ?? 'User');
  const email = String(u?.email ?? '');
  // Local avatar state so we can update immediately when events fire without waiting for a full hook refresh
  const [avatar, setAvatar] = React.useState<string>(() => {
    const raw = String(u?.image ?? u?.avatar_url ?? '') || '';
    const normalized = raw ? normalizeImageUrl(raw) : '';
    return normalized || '';
  });

  // Helper to add a cache-busting query param to an image URL.
  const addCacheBuster = React.useCallback((url: string) => {
    if (!url) return url;
    try {
      // Use URL to preserve existing query params
      const base = new URL(url, typeof window !== 'undefined' ? window.location.origin : 'http://localhost');
      base.searchParams.set('cb', String(Date.now()));
      return base.toString();
    } catch {
      // Fallback if URL parsing fails
      return url + (url.includes('?') ? '&' : '?') + 'cb=' + Date.now();
    }
  }, []);

  // Sync on user change (first mount + subsequent auth state updates)
  React.useEffect(() => {
    const raw = String(u?.image ?? u?.avatar_url ?? '') || '';
    const normalized = raw ? normalizeImageUrl(raw) || '' : '';
    if (!normalized) return;

    // If the normalized URL differs from our local avatar, set it.
    if (normalized !== avatar) {
      setAvatar(normalized);
      return;
    }

    // If it's the same URL as currently stored, the browser may be serving a cached copy.
    // Only add a cache-busting param if one isn't already present.
    if (avatar && !/([?&])cb=\d+/.test(avatar)) {
      setAvatar(addCacheBuster(normalized));
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [u?.image, u?.avatar_url]);

  // Ensure we have the freshest profile when this card mounts.
  // Some flows update the avatar on the server but the client-side `me` cache
  // may be stale until a manual refresh — call `refresh` once on mount to
  // hydrate the latest user/seller data so avatar displays without a full page reload.
  React.useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        // refresh may be undefined for unauthenticated states; guard it
        if (!cancelled && typeof refresh === 'function') await refresh();
      } catch (e) {
        // ignore errors — this is a best-effort UX improvement
      }
    })();
    return () => { cancelled = true; };
  // run only once on mount
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Listen for global me-refreshed events (avatar upload dispatches this) to update avatar instantly
  React.useEffect(() => {
    const handler = (e: Event) => {
      try {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const detail = (e as any).detail as { user?: any; seller?: any } | undefined;
        const candidate = detail?.user?.image ?? detail?.user?.avatar_url ?? detail?.seller?.image ?? '';
        if (candidate && typeof candidate === 'string') {
          const normalized = normalizeImageUrl(candidate) || '';
          if (!normalized) return;

          // If the returned URL differs from current avatar, set it directly.
          if (normalized !== avatar) {
            setAvatar(normalized);
            return;
          }

          // If it's the same URL, the browser may be serving a cached copy. Add cache-buster
          // unless one is already present.
          if (avatar && !/([?&])cb=\d+/.test(avatar)) {
            setAvatar(addCacheBuster(normalized));
          }
        }
      } catch {}
    };
    window.addEventListener('me-refreshed', handler);
    return () => window.removeEventListener('me-refreshed', handler);
  }, [avatar, addCacheBuster]);

  return (
    <Card sx={{ p: 2, borderRadius: 3, display: 'flex', alignItems: 'center', gap: 3, mb: 3, boxShadow: '0 6px 20px rgba(99,102,241,0.06)' ,color: '#a5b4fc' }}>
      <Box sx={{ position: 'relative' }}>
        {/* Mirror buyer flow: avatar with camera icon opens a dialog containing the uploader */}
        <AvatarUploadDialog
          currentUrl={avatar || undefined}
          size={96}
          badge
          onUpload={async (formData: FormData) => {
            const res = await clientUploadProfileImage(formData);
            if (res?.me) {
              try {
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                const meAny = res.me as any;
                const detail = { user: (meAny?.user as any) ?? (meAny as any), seller: (meAny?.seller as any) ?? undefined };
                window.dispatchEvent(new CustomEvent('me-refreshed', { detail }));
              } catch {}
            } else {
              try { await refresh?.(); } catch {}
            }
            // Attempt optimistic avatar preview using returned image path if present
            try {
              const img = (res as any)?.image as string | undefined;
              if (img && img.trim()) {
                const norm = normalizeImageUrl(img.trim()) || '';
                if (norm) setAvatar(addCacheBuster(norm));
              }
            } catch {}
          }}
        />
      </Box>

      <Box sx={{ flex: 1 }}>
        <Typography variant="h6" fontWeight={800} sx={{ color: '#23234a' }}>
          {name}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          {email}
        </Typography>
      </Box>

      <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
        {/* Edit profile dialog trigger (reuses buyer form and unified API) */}
        <EditProfileDialogButton
          onSave={async (payload) => {
            try {
              const res = await patchProfile(payload as any);
              const ok = (res as any)?.ok !== false;
              try { await refresh?.(); } catch {}
              return !!ok;
            } catch {
              return false;
            }
          }}
        />
        <Box sx={{ bgcolor: 'white', px: 2, py: 1, borderRadius: 2, textAlign: 'center', minWidth: 72, boxShadow: '0 2px 10px rgba(99,102,241,0.04)' }}>
          <Typography variant="h5" fontWeight={900} color="primary">08</Typography>
          <Typography variant="caption" color="text.secondary">All Orders</Typography>
        </Box>
        <Box sx={{ bgcolor: 'white', px: 2, py: 1, borderRadius: 2, textAlign: 'center', minWidth: 72, boxShadow: '0 2px 10px rgba(99,102,241,0.04)' }}>
          <Typography variant="h5" fontWeight={900} color="primary">06</Typography>
          <Typography variant="caption" color="text.secondary">Awaiting Payments</Typography>
        </Box>
      </Box>
    </Card>
  );
}
