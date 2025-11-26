"use client";
import React from 'react';
import Avatar from '@mui/material/Avatar';
import IconButton from '@mui/material/IconButton';
import CircularProgress from '@mui/material/CircularProgress';
import Tooltip from '@mui/material/Tooltip';
import Snackbar from '@mui/material/Snackbar';
import Alert from '@mui/material/Alert';
import { uploadProfileImage } from '@/services/client/profileImageClient';
import { useMe } from '@/hooks/useMe';

type Props = {
  size?: number;
};

export default function SellerAvatarUploader({ size = 32 }: Props) {
  const { user, refresh } = useMe();
  const [uploading, setUploading] = React.useState(false);
  const [localSrc, setLocalSrc] = React.useState<string | undefined>(undefined);
  const inputRef = React.useRef<HTMLInputElement | null>(null);

  React.useEffect(() => {
    // prefer user image if available
    if (user) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const u: any = user as any;
      setLocalSrc((u.image as string) || (u.avatar_url as string) || undefined);
    }
  }, [user]);

  const onPick = React.useCallback(() => {
    inputRef.current?.click();
  }, []);

  const onFile = React.useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const form = new FormData();
      form.append('image', file, file.name);
      const res = await uploadProfileImage(form);
      if (res && (res.image || res.raw || res.me)) {
        const image = res.image ?? (res.raw && typeof res.raw === 'string' ? res.raw : undefined);
        if (image) {
          setLocalSrc(image as string);
        }
        // Inform local useMe cache if backend returned `me` object
          try {
            if (res.me) {
              // normalize shape safely
              // eslint-disable-next-line @typescript-eslint/no-explicit-any
              const meAny = res.me as any;
              const detail = { user: (meAny?.user as any) ?? (meAny as any), seller: (meAny?.seller as any) ?? undefined };
              try {
                window.dispatchEvent(new CustomEvent('me-refreshed', { detail }));
              } catch {}
            } else {
              // fallback: request a refresh via hook
              try {
                refresh?.();
              } catch {}
            }
        } catch (e) {}
        // show success toast
        try {
          setToast({ open: true, message: 'Profile image updated', severity: 'success' });
        } catch {}
      }
    } catch (err) {
      // keep simple: log
      // eslint-disable-next-line no-console
      console.error('Failed to upload avatar', err);
      try {
        setToast({ open: true, message: String((err as Error)?.message ?? 'Upload failed'), severity: 'error' });
      } catch {}
    } finally {
      setUploading(false);
      // reset input so selecting same file again will fire change
      try {
        if (inputRef.current) inputRef.current.value = '';
      } catch {}
    }
  }, [refresh]);

  const [toast, setToast] = React.useState<{ open: boolean; message?: string; severity?: 'success' | 'error' | 'info' }>(() => ({ open: false }));
  const handleCloseToast = React.useCallback(() => setToast((t) => ({ ...t, open: false })), []);

  const initials = React.useMemo(() => {
    if (!user) return 'U';
    const name = (user.name || user.email || 'U').toString();
    return name
      .split(' ')
      .map((p) => p[0])
      .join('')
      .slice(0, 2)
      .toUpperCase();
  }, [user]);

  return (
    <div>
      <input
        aria-hidden
        style={{ display: 'none' }}
        ref={inputRef}
        type="file"
        accept="image/*"
        onChange={onFile}
      />
      <Tooltip title={user?.name || user?.email || 'Account'}>
        <IconButton onClick={onPick} size="small" sx={{ ml: 1 }}>
          {uploading ? (
            <CircularProgress size={size * 0.8} />
          ) : (
            <Avatar src={typeof localSrc === 'string' ? localSrc : undefined} sx={{ width: size, height: size, bgcolor: '#6366f1', color: '#fff', fontWeight: 800 }}>
              {!localSrc ? initials : null}
            </Avatar>
          )}
        </IconButton>
      </Tooltip>
      <Snackbar open={toast.open} autoHideDuration={3000} onClose={handleCloseToast}>
        <Alert onClose={handleCloseToast} severity={toast.severity ?? 'info'} sx={{ width: '100%' }}>
          {toast.message}
        </Alert>
      </Snackbar>
    </div>
  );
}
