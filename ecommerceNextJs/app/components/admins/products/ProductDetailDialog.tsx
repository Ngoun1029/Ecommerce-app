'use client';

import { useEffect, useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Typography,
  Box,
  Grid,
  Chip,
  Divider,
  IconButton,
  ImageList,
  ImageListItem,
  Button,
  CircularProgress,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import { ProductDetail, ProductsDetailResponse } from '@/types/admins/Products';
import { getProductDetails } from '@/services/admins/Products';

interface ProductDetailDialogProps {
  open: boolean;
  onClose: () => void;
  productId: number | null;
}

export default function ProductDetailDialog({
  open,
  onClose,
  productId,
}: ProductDetailDialogProps) {
  const [loading, setLoading] = useState(false);
  const [product, setProduct] = useState<ProductDetail | null>(null);

  useEffect(() => {
    const fetchDetails = async () => {
      if (!productId) return;
      setLoading(true);
      try {
        const res: ProductsDetailResponse = await getProductDetails(productId);
        if (res && res.data) setProduct(res.data);
      } catch (err) {
        console.error('Failed to load product details:', err);
      } finally {
        setLoading(false);
      }
    };

    if (open) fetchDetails();
  }, [open, productId]);

  const images = product ? Object.values(product.image || {}) : [];
  const firstImage = images.length > 0 ? images[0] : '/placeholder.png';

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth="md"
      scroll="paper"
      PaperProps={{
        sx: { borderRadius: 4, overflow: 'hidden' },
      }}
    >
      {/* Header */}
      <DialogTitle
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          bgcolor: 'grey.100',
          p: 2,
        }}
      >
        {/* ⚠️ FIX: prevent heading nesting issue */}
        <Typography variant="h6" component="span" fontWeight={700}>
          {product ? product.name : 'Product Details'}
        </Typography>
        <IconButton onClick={onClose} size="small">
          <CloseIcon />
        </IconButton>
      </DialogTitle>

      {/* Content */}
      <DialogContent dividers>
        {loading ? (
          <Box display="flex" justifyContent="center" alignItems="center" minHeight={300}>
            <CircularProgress />
          </Box>
        ) : product ? (
          <Grid container spacing={4}>
            {/* LEFT SIDE — IMAGE SECTION */}
            <Grid
              item
              xs={12}
              md={5}
              sx={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
              }}
            >
              <Box
                component="img"
                src={firstImage}
                alt={product.name}
                sx={{
                  width: '100%',
                  height: 320,
                  borderRadius: 2,
                  objectFit: 'cover',
                  mb: 2,
                  boxShadow: 2,
                }}
              />
              {images.length > 1 && (
                <ImageList cols={4} gap={8}>
                  {images.map((url, i) => (
                    <ImageListItem key={i}>
                      <img
                        src={url}
                        alt={`thumb-${i}`}
                        loading="lazy"
                        style={{
                          borderRadius: 8,
                          cursor: 'pointer',
                          border: '1px solid #eee',
                        }}
                      />
                    </ImageListItem>
                  ))}
                </ImageList>
              )}
            </Grid>

            {/* RIGHT SIDE — INFORMATION SECTION */}
            <Grid item xs={12} md={7}>
              {/* Top Info */}
              <Box display="flex" alignItems="center" justifyContent="space-between" mb={1}>
                <Typography variant="subtitle2" color="text.secondary">
                  ID: {product.id}
                </Typography>
                <Chip
                  label={product.status === 'active' ? 'Active' : 'Inactive'}
                  color={product.status === 'active' ? 'success' : 'default'}
                  size="small"
                  sx={{ fontWeight: 600 }}
                />
              </Box>

              {/* Pricing */}
              <Typography variant="h5" fontWeight={700} mb={1}>
                ${Number(product.price).toFixed(2)}
              </Typography>
              {product.sale_price && (
                <Typography
                  variant="body2"
                  color="text.secondary"
                  sx={{ textDecoration: 'line-through' }}
                >
                  ${Number(product.sale_price).toFixed(2)}
                </Typography>
              )}

              <Divider sx={{ my: 2 }} />

              {/* Description */}
              <Typography variant="subtitle1" fontWeight={600} gutterBottom>
                Description
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ whiteSpace: 'pre-line' }}>
                {product.description || 'No description provided.'}
              </Typography>

              <Divider sx={{ my: 2 }} />

              {/* Basic Info */}
              <Grid container spacing={1}>
                <Grid item xs={6}>
                  <Typography variant="body2">Stock:</Typography>
                  <Typography variant="subtitle2">{product.stock}</Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="body2">Sold:</Typography>
                  <Typography variant="subtitle2">{product.sale_count}</Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="body2">Free Delivery:</Typography>
                  <Typography variant="subtitle2">
                    {product.free_delivery ? 'Yes' : 'No'}
                  </Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="body2">Delivery Fee:</Typography>
                  <Typography variant="subtitle2">${product.delivery_fee}</Typography>
                </Grid>
              </Grid>

              <Divider sx={{ my: 2 }} />

              {/* Attributes */}
              <Typography variant="subtitle1" fontWeight={600}>
                Attributes
              </Typography>
              <Box display="flex" flexWrap="wrap" gap={1} mt={1}>
                {product.attributes.color.map((color) => (
                  <Chip key={color} label={color} variant="outlined" />
                ))}
                {product.attributes.size.map((size) => (
                  <Chip key={size} label={size} color="secondary" variant="outlined" />
                ))}
              </Box>

              <Divider sx={{ my: 2 }} />

              {/* Seller Info */}
              <Typography variant="subtitle1" fontWeight={600}>
                Seller Info
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {product.seller.user.full_name} — {product.seller.user.email}
              </Typography>

              <Divider sx={{ my: 2 }} />

              {/* Category */}
              <Typography variant="subtitle1" fontWeight={600}>
                Category
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {product.category.name}
              </Typography>
            </Grid>
          </Grid>
        ) : (
          <Typography variant="body2" color="text.secondary">
            Product not found.
          </Typography>
        )}
      </DialogContent>

      {/* Footer */}
      <DialogActions sx={{ p: 2 }}>
        <Button onClick={onClose} color="inherit">
          Close
        </Button>
      </DialogActions>
    </Dialog>
  );
}
