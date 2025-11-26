'use client';
import React from 'react';
import { normalizeImageUrl } from '@/lib/media';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import Stack from '@mui/material/Stack';
import Chip from '@mui/material/Chip';
import Divider from '@mui/material/Divider';
import Box from '@mui/material/Box';
import Avatar from '@mui/material/Avatar';
import { Grid } from '@mui/material';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import StarIcon from '@mui/icons-material/Star';
import LocalShippingIcon from '@mui/icons-material/LocalShipping';
import AttachMoneyIcon from '@mui/icons-material/AttachMoney';
import Inventory2Icon from '@mui/icons-material/Inventory2';

type Detail = {
  id: number | string;
  name?: string;
  description?: string;
  category?: { id: number | string; name?: string };
  category_id?: number | string;
  price?: string | number;
  sale_price?: string | number;
  stock?: number;
  free_delivery?: boolean;
  in_stock?: boolean;
  image?: Record<string, string> | string | Array<string>;
  attributes?: { color?: string[]; size?: string[] };
  created_at?: string;
  updated_at?: string;
  // extra fields from API
  verified?: boolean;
  status?: string;
  badge?: string;
  point?: number;
  sale_count?: number;
  review_count?: number;
  delivery_fee?: string | number;
};


function toArrayImages(img: Detail['image']): string[] {
  if (!img) return [];
  const urls = Array.isArray(img)
    ? (img as string[])
    : typeof img === 'string'
      ? [img]
      : Object.values(img as Record<string, string>);
  return urls.map((u) => normalizeImageUrl(u)).filter(Boolean) as string[];
}

export default function ProductDetailDialog({
  id,
  open,
  onClose,
  onEdit,
}: {
  id: number | string | null;
  open: boolean;
  onClose: () => void;
  onEdit?: (id: number | string) => void;
}) {
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [data, setData] = React.useState<Detail | null>(null);

  React.useEffect(() => {
    let alive = true;
    async function load() {
      if (!open || id == null) return;
      setLoading(true);
      setError(null);
      try {
  const { getSellerProductClient } = await import('@/services/client/sellerClient');
        const d = await getSellerProductClient(id);
        if (alive) setData(d as Detail);
      } catch (e) {
        if (alive) setError('Failed to load product');
      } finally {
        if (alive) setLoading(false);
      }
    }
    load();
    return () => {
      alive = false;
    };
  }, [open, id]);

  const imgs = toArrayImages(data?.image);
  const price = data?.sale_price ?? data?.price;
  const originalPrice = data?.sale_price ? data?.price : undefined;

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle>Product Detail {data?.name ? `– ${data.name}` : ''}</DialogTitle>
      <DialogContent dividers>
        {loading ? (
          <Typography color="text.secondary">Loading…</Typography>
        ) : error ? (
          <Typography color="error">{error}</Typography>
        ) : !data ? (
          <Typography color="text.secondary">No data</Typography>
        ) : (
          <Stack spacing={2}>
            {/* Top area: large image + summary */}
            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '220px 1fr' }, gap: 2 }}>
              <Box>
                <Box sx={{ display: 'flex', gap: 1 }}>
                  {imgs && imgs.length ? (
                    // main image
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={imgs[0]}
                      alt="main"
                      style={{ width: 160, height: 160, objectFit: 'cover', borderRadius: 8, border: '1px solid #eee' }}
                    />
                  ) : (
                    <Avatar variant="rounded" sx={{ width: 160, height: 160 }} />
                  )}
                </Box>
                <Box sx={{ mt: 1, display: 'flex', gap: 1, overflowX: 'auto' }}>
                  {imgs.slice(1, 6).map((u, i) => (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img key={i} src={u} alt={`thumb-${i}`} style={{ width: 72, height: 72, objectFit: 'cover', borderRadius: 6, border: '1px solid #eee' }} />
                  ))}
                </Box>
              </Box>

              <Box>
                <Stack spacing={1}>
                  <Stack direction="row" alignItems="center" spacing={1}>
                    <Typography variant="h6" sx={{ fontWeight: 700 }}>{data.name}</Typography>
                    {data.verified ? (
                      <Chip icon={<CheckCircleIcon />} label="Verified" color="success" size="small" />
                    ) : null}
                    <Chip label={String(data.status ?? '').toUpperCase() || '—'} size="small" />
                    {data.badge && data.badge !== 'none' ? <Chip label={data.badge} color="secondary" size="small" /> : null}
                  </Stack>

                  <Stack direction="row" spacing={2} alignItems="center">
                    <Stack>
                      <Typography variant="subtitle2" color="text.secondary">Price</Typography>
                      <Stack direction="row" spacing={1} alignItems="center">
                        <Typography variant="h6" sx={{ color: 'primary.main', fontWeight: 700 }}>
                          ${String(price ?? '—')}
                        </Typography>
                        {originalPrice ? (
                          <Typography variant="body2" sx={{ textDecoration: 'line-through', color: 'text.secondary' }}>${String(originalPrice)}</Typography>
                        ) : null}
                      </Stack>
                    </Stack>

                    <Stack>
                      <Typography variant="subtitle2" color="text.secondary">Points</Typography>
                      <Chip icon={<StarIcon />} label={String(data.point ?? '—')} size="small" />
                    </Stack>

                    <Stack>
                      <Typography variant="subtitle2" color="text.secondary">Sold</Typography>
                      <Typography>{String(data.sale_count ?? 0)}</Typography>
                    </Stack>

                    <Stack>
                      <Typography variant="subtitle2" color="text.secondary">Reviews</Typography>
                      <Typography>{String(data.review_count ?? 0)}</Typography>
                    </Stack>
                  </Stack>

                  <Stack direction="row" spacing={1} alignItems="center">
                    <LocalShippingIcon fontSize="small" color={data.free_delivery ? 'success' : 'inherit'} />
                    <Typography variant="body2">{data.free_delivery ? 'Free delivery' : `Delivery: $${data.delivery_fee ?? '—'}`}</Typography>
                    <Inventory2Icon fontSize="small" />
                    <Typography variant="body2">Stock: {String(data.stock ?? '—')}</Typography>
                  </Stack>
                </Stack>
              </Box>
            </Box>

            <Divider />

            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '260px 1fr' }, gap: 2 }}>
              <Box>
                <Stack spacing={0.5}>
                  <Typography variant="subtitle2" color="text.secondary">Category</Typography>
                  <Typography>{data.category?.name || String(data.category_id ?? '—')}</Typography>
                </Stack>
                <Stack spacing={0.5} sx={{ mt: 1 }}>
                  <Typography variant="subtitle2" color="text.secondary">Status</Typography>
                  <Typography>{data.status ?? '—'}</Typography>
                </Stack>
              </Box>

              <Box>
                <Typography variant="subtitle2" color="text.secondary">Attributes</Typography>
                <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mt: 1 }}>
                  {(data.attributes?.color || []).map((c, i) => (
                    <Chip key={`color-${i}`} label={c} size="small" />
                  ))}
                  {(data.attributes?.size || []).map((s, i) => (
                    <Chip key={`size-${i}`} label={s} size="small" />
                  ))}
                  {!(data.attributes?.color?.length || data.attributes?.size?.length) && (
                    <Typography color="text.secondary">—</Typography>
                  )}
                </Box>
              </Box>
            </Box>

            <Divider />

            <Stack spacing={0.5}>
              <Typography variant="subtitle2" color="text.secondary">Description</Typography>
              <Typography whiteSpace="pre-wrap">{data.description || '—'}</Typography>
            </Stack>

            <Divider />

            <Stack direction="row" spacing={4}>
              <Typography variant="caption" color="text.secondary">Created: {data.created_at ? new Date(data.created_at).toLocaleString() : '—'}</Typography>
              <Typography variant="caption" color="text.secondary">Updated: {data.updated_at ? new Date(data.updated_at).toLocaleString() : '—'}</Typography>
            </Stack>
          </Stack>
        )}
      </DialogContent>
      <DialogActions>
        {id != null && (
          <Button onClick={() => id != null && onEdit?.(id)} variant="outlined">
            Edit
          </Button>
        )}
        <Button onClick={onClose} variant="contained">
          Close
        </Button>
      </DialogActions>
    </Dialog>
  );
}
