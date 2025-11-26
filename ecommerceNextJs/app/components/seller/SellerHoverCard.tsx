"use client";
import React from 'react';
import Popper from '@mui/material/Popper';
import Paper from '@mui/material/Paper';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Avatar from '@mui/material/Avatar';
import CircularProgress from '@mui/material/CircularProgress';
import ImageWithFallback from '@/components/common/ImageWithFallback';
import { normalizeImageUrl } from '@/lib/media';
import { Seller } from '@/types/Seller';
import normalizeSeller from '@/lib/normalizeSeller';

type SellerLike =
  | Seller
  | {
      id?: number | string;
      shop_name?: string;
      rating?: number;
      logo_url?: string;
      user?: { full_name?: string; image?: string; phone?: string; email?: string };
    };

export default function SellerHoverCard({
  seller,
  children,
}: {
  seller?: SellerLike;
  children: React.ReactNode;
}) {
  const ref = React.useRef<HTMLElement | null>(null);
  const [open, setOpen] = React.useState(false);
  const [loading, setLoading] = React.useState(false);
  const [profile, setProfile] = React.useState<SellerLike | null>(seller ?? null);
  const timerRef = React.useRef<number | null>(null);

  React.useEffect(() => {
    setProfile(seller ?? null);
  }, [seller]);

  const ensureProfile = React.useCallback(async () => {
    if (!profile && seller?.id) {
      setLoading(true);
      try {
        const res = await fetch(`/api/seller-profile/${seller.id}`);
        const json = await res.json();
        const data =
          json && typeof json === 'object' && 'data' in json
            ? (json as Record<string, unknown>).data
            : json;
        const normalized = normalizeSeller(data ?? json) as Partial<Seller> | null;
        setProfile(normalized ?? data ?? null);
      } catch {}
      finally { setLoading(false); }
    }
  }, [profile, seller]);

  const handleEnter = () => {
    if (timerRef.current) window.clearTimeout(timerRef.current);
    setOpen(true);
    void ensureProfile();
  };
  const handleLeave = () => {
    timerRef.current = window.setTimeout(() => setOpen(false), 120);
  };

  const displayName = (profile as any)?.shop_name ?? (profile as any)?.user?.full_name ?? 'Seller';
  const displayImage = normalizeImageUrl(
    String(((profile as any)?.user?.image ?? (profile as any)?.logo_url) ?? ''),
  );

  return (
    <span
      ref={(el) => {
        if (el) ref.current = el as unknown as HTMLElement;
      }}
      onMouseEnter={handleEnter}
      onMouseLeave={handleLeave}
      onFocus={handleEnter}
      onBlur={handleLeave}
      style={{ display: 'inline-flex', alignItems: 'center' }}
    >
      {children}
      <Popper
        open={open}
        anchorEl={ref.current}
        placement="bottom-start"
        disablePortal
        modifiers={[{ name: 'offset', options: { offset: [0, 8] } }]}
      >
        {/* <Paper
          onMouseEnter={() => {
            if (timerRef.current) window.clearTimeout(timerRef.current);
            setOpen(true);
          }}
          onMouseLeave={handleLeave}
          sx={{ p: 1.25, width: 240 }}
        >
          {loading ? (
            <Box display="flex" alignItems="center" justifyContent="center" p={2}>
              <CircularProgress size={20} />
            </Box>
          ) : (
            <Box display="flex" gap={1.25} alignItems="center">
              <Avatar sx={{ width: 44, height: 44 }}>
                <ImageWithFallback
                  src={displayImage}
                  alt={displayName}
                  style={{ width: 44, height: 44, borderRadius: 999 }}
                />
              </Avatar>
              <Typography fontWeight={800}>{displayName}</Typography>
            </Box>
          )}
        </Paper> */}
      </Popper>
    </span>
  );
}
