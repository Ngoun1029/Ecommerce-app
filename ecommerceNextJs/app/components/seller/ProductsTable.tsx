'use client';
import React, { useState } from 'react';
import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import Grid from '@mui/material/Grid';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import CardActions from '@mui/material/CardActions';
import IconButton from '@mui/material/IconButton';
import EditIcon from '@mui/icons-material/Edit';
import Paper from '@mui/material/Paper';
import Box from '@mui/material/Box';
import Table from '@mui/material/Table';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import TableCell from '@mui/material/TableCell';
import TableBody from '@mui/material/TableBody';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import Link from 'next/link';
import { Product } from '@/types/Product';
import { useRouter } from 'next/navigation';
import ProductDetailDialog from '@/components/seller/ProductDetailDialog';
import { normalizeImageUrl } from '@/lib/media';
import ImageWithFallback from '@/components/common/ImageWithFallback';
import ImageGallery from '@/components/seller/ImageGallery';
import CircularProgress from '@mui/material/CircularProgress';

export default function ProductsTable({
  products,
  onAction,
  showActions = true,
}: {
  products: Product[];
  onAction?: (type: 'delete' | 'update' | 'create', message?: string) => void;
  /** If false, hide Edit/Delete actions and render a read-only table */
  showActions?: boolean;
}) {
  const router = useRouter();
  const theme = useTheme();
  const isSmall = useMediaQuery(theme.breakpoints.down('sm'));
  // Removed delete functionality; keep component lightweight
  const [detailId, setDetailId] = useState<number | string | null>(null);
  const [galleryImages, setGalleryImages] = useState<string[]>([]);
  const [galleryOpen, setGalleryOpen] = useState(false);
  const [galleryInitialIndex, setGalleryInitialIndex] = useState(0);
  const [loadingThumb, setLoadingThumb] = useState<string | null>(null);

  // Helper to fetch product detail and extract images
  const fetchProductImages = async (id: number | string) => {
    try {
      const { getSellerProductClient } = await import('@/services/client/sellerClient');
      const data = await getSellerProductClient(id);
      const imgObj = data?.image;
      if (imgObj && typeof imgObj === 'object') {
        return Object.values(imgObj).map(normalizeImageUrl).filter(Boolean) as string[];
      } else if (typeof imgObj === 'string') {
        const url = normalizeImageUrl(imgObj);
        return url ? [url] : [];
      }
      return [];
    } catch {
      return [];
    }
  };

  // Delete handler removed per seller page requirement

  if (!products?.length)
    return (
      <Paper variant="outlined" sx={{ p: 4, textAlign: 'center' }}>
        <Typography color="text.secondary" variant="body1">
          No products yet.
        </Typography>
      </Paper>
    );

  // Responsive: show card grid on small screens
  if (isSmall) {
    return (
      <Paper variant="outlined" sx={{ width: '100%', overflow: 'hidden', p: 2 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
          <Typography variant="subtitle1" fontWeight={700}>
            Products ({products.length})
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          {products.map((p) => {
            // resolve thumbnail
            let thumb: string | null = null;
            if (typeof p.image === 'string') {
              thumb = normalizeImageUrl(p.image) || null;
            } else if (p.image && typeof p.image === 'object') {
              const vals = Object.values(p.image).map(normalizeImageUrl).filter(Boolean) as string[];
              thumb = vals[0] ?? null;
            }
            return (
              <Box key={String(p.id)}>
                <Card variant="outlined" sx={{ display: 'flex', gap: 2, alignItems: 'center', p: 1 }}>
                  <Box sx={{ width: 84, height: 84, borderRadius: 1, overflow: 'hidden', flex: '0 0 84px' }}>
                    {thumb ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={thumb} alt={p.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    ) : (
                      <Box sx={{ width: '100%', height: '100%', bgcolor: '#f3f4f6' }} />
                    )}
                  </Box>
                  <CardContent sx={{ flex: 1, p: 0 }}>
                    <Typography variant="subtitle2" sx={{ mb: 0.5 }}>{p.name}</Typography>
                    <Typography variant="body2" color="text.secondary">{p.category?.name || '—'}</Typography>
                    <Typography variant="body2" sx={{ mt: 1 }}>${p.sale_price || p.price}</Typography>
                    <Typography variant="caption" color="text.secondary">Stock: {p.stock ?? '—'}</Typography>
                  </CardContent>
                  <CardActions>
                    <IconButton size="small" component={Link} href={`/seller/products/${p.id}/edit`}>
                      <EditIcon fontSize="small" />
                    </IconButton>
                    {/* Delete action removed */}
                    <Button size="small" onClick={() => setDetailId(p.id)}>View</Button>
                  </CardActions>
                </Card>
              </Box>
            );
          })}
        </Box>
        <ProductDetailDialog
          id={detailId}
          open={detailId != null}
          onClose={() => setDetailId(null)}
          onEdit={(id) => {
            setDetailId(null);
            router.push(`/seller/products/${id}/edit`);
          }}
        />
      </Paper>
    );
  }

  return (
    <Paper variant="outlined" sx={{ width: '100%', overflow: 'hidden', p: 2 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
        <Typography variant="subtitle1" fontWeight={700}>
          Products ({products.length})
        </Typography>
      </Box>
      {/* Snackbar & deletion feedback removed */}
      <Table size="small" sx={{ borderCollapse: 'separate', borderSpacing: '0 8px' }}>
        <TableHead>
          <TableRow>
            <TableCell width={64}>ID</TableCell>
            <TableCell width={72}>Image</TableCell>
            <TableCell>Name</TableCell>
            <TableCell>Category</TableCell>
            <TableCell align="right">Price</TableCell>
            <TableCell align="right">Stock</TableCell>
            {showActions && (
              <TableCell align="center" width={200}>
                Actions
              </TableCell>
            )}
          </TableRow>
        </TableHead>
        <TableBody>
          {products.map((p) => (
            <TableRow
              key={p.id}
              hover
              sx={{
                bgcolor: 'background.paper',
                '&:hover': { boxShadow: 3, transform: 'translateY(-2px)' },
              }}
            >
              <TableCell>{p.id}</TableCell>
              <TableCell>
                {(() => {
                  // Support both single image and image map
                  let images: string[] = [];
                  if (typeof p.image === 'string') {
                    const url = normalizeImageUrl(p.image);
                    if (url) images = [url];
                  } else if (p.image && typeof p.image === 'object') {
                    images = Object.values(p.image)
                      .map(normalizeImageUrl)
                      .filter(Boolean) as string[];
                  }
                  return images.length ? (
                    <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
                      {images.map((img, idx) => (
                        <Box
                          key={img}
                          sx={{
                            width: 64,
                            height: 64,
                            borderRadius: 2,
                            overflow: 'hidden',
                            cursor: 'pointer',
                            boxShadow: 1,
                            position: 'relative',
                          }}
                          onClick={async () => {
                            const key = `${p.id}_${idx}`;
                            setLoadingThumb(key);
                            try {
                              // Fetch full product detail for all images (via Next API proxy)
                              const fullImages = await fetchProductImages(p.id);
                              const imagesToUse = fullImages.length ? fullImages : images;
                              // Try to keep the same initial image index by locating the clicked image in the full set
                              let initial = idx;
                              if (fullImages.length) {
                                const clickedUrl = images[idx];
                                const found = imagesToUse.findIndex((u) => u === clickedUrl);
                                if (found >= 0) initial = found;
                                else initial = 0;
                              }
                              setGalleryImages(imagesToUse);
                              setGalleryInitialIndex(initial);
                              setGalleryOpen(true);
                            } finally {
                              setLoadingThumb(null);
                            }
                          }}
                        >
                          <ImageWithFallback
                            src={img}
                            alt={`${p.name} ${idx + 1}`}
                            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                          />
                          {loadingThumb === `${p.id}_${idx}` && (
                            <Box
                              sx={{
                                position: 'absolute',
                                inset: 0,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                bgcolor: 'rgba(255,255,255,0.6)',
                              }}
                            >
                              <CircularProgress size={20} />
                            </Box>
                          )}
                        </Box>
                      ))}
                    </Box>
                  ) : (
                    <span style={{ color: '#999' }}>—</span>
                  );
                })()}
              </TableCell>
              <TableCell>
                <Button variant="text" onClick={() => setDetailId(p.id)} sx={{ p: 0, minWidth: 0 }}>
                  {p.name}
                </Button>
              </TableCell>
              <TableCell>{p.category?.name || '—'}</TableCell>
              <TableCell align="right">${p.sale_price || p.price}</TableCell>
              <TableCell align="right">{p.stock ?? '—'}</TableCell>
              {showActions && (
                <TableCell align="center">
                  <Stack direction="row" spacing={1} justifyContent="center">
                    <Button
                      size="small"
                      component={Link}
                      href={`/seller/products/${p.id}/edit`}
                      variant="outlined"
                    >
                      Edit
                    </Button>
                    {/* Delete button removed */}
                  </Stack>
                </TableCell>
              )}
            </TableRow>
          ))}
        </TableBody>
      </Table>
      <ProductDetailDialog
        id={detailId}
        open={detailId != null}
        onClose={() => setDetailId(null)}
        onEdit={(id) => {
          setDetailId(null);
          router.push(`/seller/products/${id}/edit`);
        }}
      />
      <ImageGallery
        images={galleryImages}
        open={galleryOpen}
        onClose={() => setGalleryOpen(false)}
        initialIndex={galleryInitialIndex}
      />
    </Paper>
  );
}
