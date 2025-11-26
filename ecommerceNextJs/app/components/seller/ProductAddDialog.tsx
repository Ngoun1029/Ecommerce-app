"use client";

import { useState, useEffect } from 'react';
import { getSellerCategoriesClient } from '@/services/client/sellerClient';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Typography,
  Button,
  TextField,
  Box,
  Divider,
  Stack,
  IconButton,
  Chip,
  CircularProgress,
  Switch,
  FormControlLabel,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import { addProduct } from '@/services/sellers/Products';
import { AddProduct } from '@/types/sellers/Products';

type ProductAddDialogProps = {
  open: boolean;
  onClose: () => void;
  onSuccess?: () => void;
};

export default function ProductAddDialog({ open, onClose, onSuccess }: ProductAddDialogProps) {
  const [form, setForm] = useState<AddProduct>({
    category_id: 0,
    name: '',
    description: '',
    price: 0,
    stock: 0,
    sale_price: 0,
    status: 'active',
    free_delivery: false,
    delivery_fee: 0,
    in_stock: true,
    point: 0,
    images: [],
    colors: [],
    sizes: [],
  });

  const [loading, setLoading] = useState(false);
  const [colorInput, setColorInput] = useState('');
  const [sizeInput, setSizeInput] = useState('');
  const [categories, setCategories] = useState<Array<Record<string, unknown>>>([]);

  useEffect(() => {
    let mounted = true;
    getSellerCategoriesClient()
      .then((res) => {
        if (mounted && Array.isArray(res)) setCategories(res as Array<Record<string, unknown>>);
      })
      .catch((e) => console.error('Failed to load categories', e));
    return () => {
      mounted = false;
    };
  }, []);

  const handleChange = (key: keyof AddProduct, value: any) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) handleChange('images', Array.from(e.target.files));
  };

  const handleAddColor = () => {
    if (colorInput && !(form.colors ?? []).includes(colorInput)) {
      handleChange('colors', [...(form.colors ?? []), colorInput]);
      setColorInput('');
    }
  };

  const handleAddSize = () => {
    if (sizeInput && !(form.sizes ?? []).includes(sizeInput)) {
      handleChange('sizes', [...(form.sizes ?? []), sizeInput]);
      setSizeInput('');
    }
  };

  const handleSubmit = async () => {
    console.log('[ProductAddDialog] handleSubmit called', { form });
    try {
      setLoading(true);
      await addProduct(form);
      setLoading(false);
      onSuccess?.();
      onClose();
    } catch (err) {
      console.error(err);
      alert('Failed to add product');
      setLoading(false);
    }
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="md"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: '20px',
          p: 2,
          backdropFilter: 'blur(12px)',
          background: 'rgba(255,255,255,0.95)',
          boxShadow: '0 8px 30px rgba(0,0,0,0.1)',
        },
      }}
    >
      {/* Header */}
      <DialogTitle
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          fontWeight: 700,
          fontSize: '1.25rem',
          color: '#1e293b',
        }}
      >
        Add New Product
        <IconButton onClick={onClose}>
          <CloseIcon />
        </IconButton>
      </DialogTitle>

      <Divider sx={{ mb: 2 }} />

      {/* Content */}
      <DialogContent>
        <Stack spacing={2}>
          <TextField
            label="Product Name"
            fullWidth
            value={form.name}
            onChange={(e) => handleChange('name', e.target.value)}
          />
          {/* Category select - load seller categories via client proxy */}
          <FormControl fullWidth>
            <InputLabel id="category-select-label">Category</InputLabel>
            <Select
              labelId="category-select-label"
              label="Category"
              value={form.category_id || ''}
              onChange={(e) => handleChange('category_id', Number(e.target.value ?? 0))}
            >
              <MenuItem value="">Select category</MenuItem>
              {categories.map((c: any) => (
                <MenuItem key={String(c.id)} value={c.id}>
                  {String(c.name ?? c.title ?? c.label ?? `Category ${c.id}`)}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          <TextField
            label="Description"
            fullWidth
            multiline
            minRows={3}
            value={form.description}
            onChange={(e) => handleChange('description', e.target.value)}
          />

          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
            <TextField
              label="Price"
              fullWidth
              type="number"
              value={form.price}
              onChange={(e) => handleChange('price', Number(e.target.value))}
            />
            <TextField
              label="Sale Price"
              fullWidth
              type="number"
              value={form.sale_price}
              onChange={(e) => handleChange('sale_price', Number(e.target.value))}
            />
          </Stack>

          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
            <TextField
              label="Stock"
              fullWidth
              type="number"
              value={form.stock}
              onChange={(e) => handleChange('stock', Number(e.target.value))}
            />
            <TextField
              label="Point"
              fullWidth
              type="number"
              value={form.point}
              onChange={(e) => handleChange('point', Number(e.target.value))}
            />
          </Stack>

          <Stack direction="row" spacing={2} alignItems="center">
            <FormControlLabel
              control={
                <Switch
                  checked={form.free_delivery}
                  onChange={(e) => handleChange('free_delivery', e.target.checked)}
                />
              }
              label="Free Delivery"
            />
            {!form.free_delivery && (
              <TextField
                label="Delivery Fee"
                fullWidth
                value={form.delivery_fee}
                onChange={(e) => handleChange('delivery_fee', Number(e.target.value))}
              />
            )}
          </Stack>

          <FormControlLabel
            control={
              <Switch
                checked={form.in_stock}
                onChange={(e) => handleChange('in_stock', e.target.checked)}
              />
            }
            label="In Stock"
          />

          {/* Colors */}
          <Box>
            <Typography variant="subtitle2" sx={{ color: '#475569', mb: 0.5 }}>
              Colors
            </Typography>
            <Stack direction="row" spacing={1} alignItems="center">
              <TextField
                label="Add color"
                size="small"
                value={colorInput}
                onChange={(e) => setColorInput(e.target.value)}
              />
              <Button
                variant="contained"
                onClick={handleAddColor}
                sx={{
                  background: 'linear-gradient(135deg, #2563eb, #60a5fa)',
                  textTransform: 'none',
                  fontWeight: 600,
                  borderRadius: '8px',
                }}
              >
                Add
              </Button>
            </Stack>
            <Stack direction="row" spacing={1} mt={1} flexWrap="wrap">
              {(form.colors ?? []).map((color) => (
                <Chip
                  key={color}
                  label={color}
                  onDelete={() =>
                    handleChange(
                      'colors',
                      (form.colors ?? []).filter((c) => c !== color),
                    )
                  }
                  sx={{
                    backgroundColor: '#e0f2fe',
                    color: '#0369a1',
                    fontWeight: 600,
                  }}
                />
              ))}
            </Stack>
          </Box>

          {/* Sizes */}
          <Box>
            <Typography variant="subtitle2" sx={{ color: '#475569', mb: 0.5 }}>
              Sizes
            </Typography>
            <Stack direction="row" spacing={1} alignItems="center">
              <TextField
                label="Add size"
                size="small"
                value={sizeInput}
                onChange={(e) => setSizeInput(e.target.value)}
              />
              <Button
                variant="contained"
                onClick={handleAddSize}
                sx={{
                  background: 'linear-gradient(135deg, #2563eb, #60a5fa)',
                  textTransform: 'none',
                  fontWeight: 600,
                  borderRadius: '8px',
                }}
              >
                Add
              </Button>
            </Stack>
            <Stack direction="row" spacing={1} mt={1} flexWrap="wrap">
              {(form.sizes ?? []).map((size) => (
                <Chip
                  key={size}
                  label={size}
                  onDelete={() =>
                    handleChange(
                      'sizes',
                      (form.sizes ?? []).filter((s) => s !== size),
                    )
                  }
                  sx={{
                    backgroundColor: '#e0f2fe',
                    color: '#0369a1',
                    fontWeight: 600,
                  }}
                />
              ))}
            </Stack>
          </Box>

          {/* Image Upload */}
          <Box>
            <Typography variant="subtitle2" sx={{ color: '#475569', mb: 0.5 }}>
              Upload Images
            </Typography>
            <Button
              variant="outlined"
              component="label"
              sx={{
                textTransform: 'none',
                fontWeight: 600,
                borderRadius: '10px',
              }}
            >
              Choose Files
              <input type="file" multiple accept="image/*" hidden onChange={handleFileChange} />
            </Button>
            <Stack direction="row" spacing={1} mt={1} flexWrap="wrap">
              {(form.images ?? []).map((img, i) => (
                <Typography key={i} variant="body2">
                  {img.name}
                </Typography>
              ))}
            </Stack>
          </Box>
        </Stack>
      </DialogContent>

      {/* Footer */}
      <DialogActions sx={{ justifyContent: 'center', pb: 2, pt: 1 }}>
        <Button
          onClick={onClose}
          sx={{
            textTransform: 'none',
            fontWeight: 600,
            borderRadius: '10px',
            px: 4,
            color: '#1e293b',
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
          {loading ? <CircularProgress size={22} sx={{ color: 'white' }} /> : 'Add Product'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
