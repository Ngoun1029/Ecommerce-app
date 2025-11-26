'use client';

import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  MenuItem,
  Stack,
  Box,
  Typography,
  Divider,
  Snackbar,
  Alert,
  CircularProgress,
} from '@mui/material';
import { useEffect, useRef, useState } from 'react';
import { editBanners } from '@/services/admins/Banners';
import { getProductsList } from '@/services/admins/Products';
import { Banner } from '@/types/admins/Banners';

type BannerEditDialogProps = {
  open: boolean;
  onClose: () => void;
  banner?: Banner | null;
  onSuccess?: () => void;
};

type Product = {
  id: number;
  name: string;
};

export default function BannerEditDialog({
  open,
  onClose,
  banner,
  onSuccess,
}: BannerEditDialogProps) {
  const [productId, setProductId] = useState<number | ''>(banner?.product_id || '');
  const [status, setStatus] = useState<string>(banner?.status || 'active');
  const [loading, setLoading] = useState(false);
  const [snackbar, setSnackbar] = useState<{
    open: boolean;
    message: string;
    severity: 'success' | 'error';
  }>({
    open: false,
    message: '',
    severity: 'success',
  });

  // product dropdown state
  const [products, setProducts] = useState<Product[]>([]);
  const [productPage, setProductPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [productLoading, setProductLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  // Reset + load when dialog opens
  useEffect(() => {
    if (open) {
      setProducts([]);
      setProductPage(1);
      setHasMore(true);
      fetchProducts(1);
    }
  }, [open]);

  // Reset banner info when passed in
  useEffect(() => {
    if (banner) {
      setProductId(banner.product_id || '');
      setStatus(banner.status || 'active');
    }
  }, [banner]);

  const fetchProducts = async (page: number) => {
    try {
      if (productLoading || !hasMore) return;
      setProductLoading(true);
      const res = await getProductsList(10, page);
      const newData = res?.data || [];

      setProducts((prev) => [...prev, ...newData]);
      if (newData.length < 10) {
        setHasMore(false);
      } else {
        setProductPage(page + 1);
      }
    } catch (error: any) {
      console.error('Failed to load products:', error);
      setSnackbar({
        open: true,
        message: 'Failed to load products list',
        severity: 'error',
      });
    } finally {
      setProductLoading(false);
    }
  };

  // Infinite scroll handler
  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const { scrollTop, scrollHeight, clientHeight } = e.currentTarget;
    if (scrollTop + clientHeight >= scrollHeight - 20 && hasMore && !productLoading) {
      fetchProducts(productPage);
    }
  };

  const handleSubmit = async () => {
    if (!banner) return;

    if (!productId) {
      setSnackbar({ open: true, message: 'Product cannot be empty.', severity: 'error' });
      return;
    }

    try {
      setLoading(true);
      await editBanners(banner.id, { product_id: Number(productId), status });
      setSnackbar({ open: true, message: 'Banner updated successfully!', severity: 'success' });
      if (onSuccess) onSuccess();
      setTimeout(() => {
        setLoading(false);
        onClose();
      }, 1000);
    } catch (error: any) {
      setSnackbar({
        open: true,
        message: error.message || 'Failed to update banner.',
        severity: 'error',
      });
      setLoading(false);
    }
  };

  return (
    <>
      <Dialog
        open={open}
        onClose={onClose}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: '20px',
            p: 2,
            backdropFilter: 'blur(12px)',
            background: 'rgba(255,255,255,0.9)',
          },
        }}
      >
        <DialogTitle
          sx={{
            fontWeight: 700,
            textAlign: 'center',
            color: '#1e293b',
          }}
        >
          Edit Banner
        </DialogTitle>

        <Divider sx={{ mb: 2 }} />

        <DialogContent>
          <Stack spacing={3}>
            <Box
              sx={{
                p: 2,
                borderRadius: 2,
                backgroundColor: 'rgba(241,245,249,0.7)',
                boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
              }}
            >
              <Stack spacing={2}>
                {/* Product dropdown with scroll pagination */}
                <TextField
                  label="Select Product"
                  select
                  fullWidth
                  value={productId}
                  onChange={(e) => setProductId(Number(e.target.value))}
                  SelectProps={{
                    MenuProps: {
                      PaperProps: {
                        ref: scrollRef,
                        onScroll: handleScroll,
                        style: { maxHeight: 300 },
                      },
                    },
                  }}
                >
                  {products.map((product) => (
                    <MenuItem key={product.id} value={product.id}>
                      {product.name} (ID: {product.id})
                    </MenuItem>
                  ))}

                  {productLoading && (
                    <MenuItem disabled>
                      <CircularProgress size={20} sx={{ mr: 1 }} /> Loading...
                    </MenuItem>
                  )}

                  {!hasMore && !productLoading && products.length > 0 && (
                    <MenuItem disabled>
                      <Typography variant="body2" color="text.secondary">
                        — End of list —
                      </Typography>
                    </MenuItem>
                  )}

                  {products.length === 0 && !productLoading && (
                    <MenuItem disabled>No products found</MenuItem>
                  )}
                </TextField>

                <TextField
                  label="Status"
                  select
                  fullWidth
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                >
                  <MenuItem value="active">Active</MenuItem>
                  <MenuItem value="inactive">Inactive</MenuItem>
                </TextField>
              </Stack>
            </Box>
          </Stack>
        </DialogContent>

        <DialogActions sx={{ justifyContent: 'center', pb: 2 }}>
          <Button
            onClick={onClose}
            disabled={loading}
            sx={{
              color: '#475569',
              fontWeight: 600,
              textTransform: 'none',
              borderRadius: '10px',
            }}
          >
            Cancel
          </Button>
          <Button
            variant="contained"
            onClick={handleSubmit}
            disabled={loading}
            sx={{
              background: 'linear-gradient(135deg, #2563eb, #60a5fa)',
              color: 'white',
              fontWeight: 600,
              textTransform: 'none',
              borderRadius: '10px',
              px: 4,
              '&:hover': {
                background: 'linear-gradient(135deg, #1d4ed8, #3b82f6)',
              },
            }}
          >
            {loading ? <CircularProgress size={22} color="inherit" /> : 'Save'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Snackbar */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={3000}
        onClose={() => setSnackbar((s) => ({ ...s, open: false }))}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert
          onClose={() => setSnackbar((s) => ({ ...s, open: false }))}
          severity={snackbar.severity}
          variant="filled"
          sx={{ width: '100%' }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </>
  );
}
