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
  IconButton,
  Typography,
  Divider,
  Snackbar,
  Alert,
  CircularProgress,
} from '@mui/material';
import { AddCircleOutline, DeleteOutline } from '@mui/icons-material';
import { useState, useEffect, useRef } from 'react';
import { addBanners } from '@/services/admins/Banners';
import { getProductsList } from '@/services/admins/Products';

type Product = {
  id: number;
  name: string;
};

type BannerItem = {
  product_id: number | '';
  status: string;
};

type BannerAddDialogProps = {
  open: boolean;
  onClose: () => void;
  onSuccess?: () => void;
};

export default function BannerAddDialog({ open, onClose, onSuccess }: BannerAddDialogProps) {
  const [banners, setBanners] = useState<BannerItem[]>([{ product_id: '', status: 'active' }]);
  const [loading, setLoading] = useState(false);
  const [products, setProducts] = useState<Product[]>([]);
  const [productPage, setProductPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [productLoading, setProductLoading] = useState(false);
  const [snackbar, setSnackbar] = useState<{
    open: boolean;
    message: string;
    severity: 'success' | 'error';
  }>({ open: false, message: '', severity: 'success' });

  const scrollRef = useRef<HTMLDivElement | null>(null);

  // Fetch products on open
  useEffect(() => {
    if (open) {
      setProducts([]);
      setProductPage(1);
      setHasMore(true);
      fetchProducts(1);
    }
  }, [open]);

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

  // Infinite scroll inside dropdown
  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const { scrollTop, scrollHeight, clientHeight } = e.currentTarget;
    if (scrollTop + clientHeight >= scrollHeight - 20 && hasMore && !productLoading) {
      fetchProducts(productPage);
    }
  };

  const handleAddRow = () => {
    setBanners((prev) => [...prev, { product_id: '', status: 'active' }]);
  };

  const handleRemoveRow = (index: number) => {
    setBanners((prev) => prev.filter((_, i) => i !== index));
  };

  const handleChange = (index: number, field: keyof BannerItem, value: any) => {
    setBanners((prev) => prev.map((item, i) => (i === index ? { ...item, [field]: value } : item)));
  };

  const handleSubmit = async () => {
    const payload = { banners: banners.filter((b) => b.product_id !== '') };
    if (payload.banners.length === 0) {
      setSnackbar({
        open: true,
        message: 'Please add at least one valid banner.',
        severity: 'error',
      });
      return;
    }

    try {
      setLoading(true);
      await addBanners(payload);
      setSnackbar({
        open: true,
        message: 'Banners created successfully',
        severity: 'success',
      });
      if (onSuccess) onSuccess();
      setTimeout(() => {
        setLoading(false);
        onClose();
      }, 1200);
    } catch (error: any) {
      setSnackbar({
        open: true,
        message: error.message || 'Failed to create banners',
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
          Add New Banners
        </DialogTitle>

        <Divider sx={{ mb: 2 }} />

        <DialogContent>
          <Stack spacing={3}>
            {banners.map((banner, index) => (
              <Box
                key={index}
                sx={{
                  p: 2,
                  borderRadius: 2,
                  backgroundColor: 'rgba(241,245,249,0.7)',
                  boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
                }}
              >
                <Stack direction="row" justifyContent="space-between" alignItems="center" mb={1}>
                  <Typography variant="subtitle1" fontWeight={600}>
                    Banner #{index + 1}
                  </Typography>
                  {banners.length > 1 && (
                    <IconButton color="error" onClick={() => handleRemoveRow(index)} size="small">
                      <DeleteOutline />
                    </IconButton>
                  )}
                </Stack>

                <Stack spacing={2}>
                  {/* Product dropdown with scroll pagination */}
                  <TextField
                    label="Select Product"
                    select
                    fullWidth
                    value={banner.product_id}
                    onChange={(e) => handleChange(index, 'product_id', Number(e.target.value))}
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
                    value={banner.status}
                    onChange={(e) => handleChange(index, 'status', e.target.value)}
                  >
                    <MenuItem value="active">Active</MenuItem>
                    <MenuItem value="inactive">Inactive</MenuItem>
                  </TextField>
                </Stack>
              </Box>
            ))}

            <Button
              startIcon={<AddCircleOutline />}
              onClick={handleAddRow}
              variant="outlined"
              sx={{
                alignSelf: 'center',
                borderRadius: '10px',
                textTransform: 'none',
                borderColor: '#2563eb',
                color: '#2563eb',
                '&:hover': { backgroundColor: '#eff6ff' },
              }}
            >
              Add Another
            </Button>
          </Stack>
        </DialogContent>

        <DialogActions sx={{ justifyContent: 'center', pb: 2 }}>
          <Button
            onClick={onClose}
            sx={{
              color: '#475569',
              fontWeight: 600,
              textTransform: 'none',
              borderRadius: '10px',
            }}
            disabled={loading}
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
            {loading ? 'Saving...' : 'Submit'}
          </Button>
        </DialogActions>
      </Dialog>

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
