'use client';
/**
 * NOTE: Edit-only form
 * Creation flow has moved to ProductAddDialog. Do not use this component for creating products.
 */
import React, { useState } from 'react';
import useSellerApi from '@/services/client/useSellerApi';
import {
  getSellerCategoriesClient,
  getSellerProductEditClient,
  updateProductClientJSON,
} from '../../../services/client/sellerClient';
import Box from '@mui/material/Box';
import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import { Product } from '@/types/Product';
import { useRouter } from 'next/navigation';
import Checkbox from '@mui/material/Checkbox';
import FormControlLabel from '@mui/material/FormControlLabel';
import Chip from '@mui/material/Chip';
import MenuItem from '@mui/material/MenuItem';
import Select from '@mui/material/Select';
import InputLabel from '@mui/material/InputLabel';
import FormControl from '@mui/material/FormControl';
import Snackbar from '@mui/material/Snackbar';
import Alert from '@mui/material/Alert';

interface Props {
  initial?: Partial<Product>;
  onSubmit?: (payload: Partial<Product>) => Promise<boolean> | void;
}

// LooseProduct is a permissive shape for incoming `initial` data from server endpoints
// It avoids using `any` while still allowing flexible fields we often receive (strings, objects).
type LooseProduct = Partial<Product> & {
  slug?: string;
  attributes?: Record<string, unknown> | string;
  image?: Record<string, string> | string[] | string;
  seller?: { id?: number | string };
  seller_id?: number | string;
  [key: string]: unknown;
};

export default function ProductForm({ initial, onSubmit }: Props) {
  type ProductDraft = Partial<Product> & {
    description?: string;
    colors?: string[];
    sizes?: string[];
    images?: File[];
    free_delivery?: boolean;
    in_stock?: boolean;
    status?: string;
    delivery_fee?: number | string;
    category_id?: number | string | undefined;
  };
  const init = initial as LooseProduct | undefined;
  // helper: parse attributes into arrays (color/size)
  const parseAttrArray = (attrs: LooseProduct['attributes'], key: string): string[] => {
    if (!attrs) return [];
    if (typeof attrs === 'string') {
      try {
        const parsed = JSON.parse(attrs);
        const val =
          parsed && typeof parsed === 'object'
            ? (parsed as Record<string, unknown>)[key]
            : undefined;
        return Array.isArray(val) ? (val.filter((v) => typeof v === 'string') as string[]) : [];
      } catch {
        return [];
      }
    }
    if (typeof attrs === 'object') {
      const val = (attrs as Record<string, unknown>)[key];
      return Array.isArray(val) ? (val.filter((v) => typeof v === 'string') as string[]) : [];
    }
    return [];
  };

  const [prod, setProd] = useState<ProductDraft>({
    id: init?.id,
    name: init?.name ?? '',
    price: String(init?.price ?? ''),
    stock: init?.stock ?? 0,
    sale_price: init?.sale_price ?? '',
    category_id: init?.category_id ?? undefined,
    // Preserve existing image map (Record<string,string>) when editing
    image: init?.image ?? '',
    description: init?.description ?? '',
    colors: parseAttrArray(init?.attributes, 'color'),
    sizes: parseAttrArray(init?.attributes, 'size'),
    free_delivery: (init as Record<string, unknown>)?.free_delivery
      ? Boolean((init as Record<string, unknown>)?.free_delivery)
      : false,
    in_stock: (init as Record<string, unknown>)?.in_stock
      ? Boolean((init as Record<string, unknown>)?.in_stock)
      : true,
  });
  const [loading, setLoading] = useState(false);
  const [categories, setCategories] = useState<Array<{ id: number | string; name: string }>>([]);
  const router = useRouter();
  const update =
    <K extends keyof ProductDraft>(k: K) =>
    (e: React.ChangeEvent<HTMLInputElement>) =>
      setProd({ ...prod, [k]: e.target.value } as ProductDraft);
  const { loading: apiLoading, toast, call, success, closeToast } = useSellerApi();

  React.useEffect(() => {
    // Load categories via internal API (role-guarded)
    (async () => {
      try {
        const list = await getSellerCategoriesClient();
        const normalized = list
          .map((c: unknown) => {
            if (!c || typeof c !== 'object') return null;
            const obj = c as Record<string, unknown>;
            const id = obj.id ?? obj.value ?? obj.key;
            const name = obj.name ?? obj.label ?? String(id ?? '');
            return id == null ? null : { id: id as number | string, name: String(name) };
          })
          .filter(
            (v: { id: number | string; name: string } | null): v is { id: number | string; name: string } =>
              v !== null,
          );
        setCategories(normalized);
      } catch {
        setCategories([]);
      }
    })();
  }, []);

  // Refresh latest edit payload on mount to ensure form shows freshest data
  React.useEffect(() => {
    let alive = true;
    (async () => {
      try {
        if (!init?.id) return;
        const latest = await getSellerProductEditClient(init.id);
        if (!alive || !latest) return;
        // normalize latest into our ProductDraft shape
  const latestObj = ((latest as any) && ((latest as any).data ?? (latest as any))) as LooseProduct;
        setProd((prev) => ({
          ...prev,
          name: (latestObj?.name as string) ?? prev.name,
          price: String(((latestObj as any)?.price ?? (prev.price ? Number(prev.price) : 0)) as number),
          stock: (latestObj?.stock as number) ?? prev.stock,
          sale_price: (latestObj?.sale_price as any) ?? prev.sale_price,
          category_id: (latestObj?.category_id as any) ?? prev.category_id,
          image: latestObj?.image ?? prev.image,
          description: (latestObj?.description as string) ?? prev.description,
          colors: parseAttrArray(latestObj?.attributes, 'color') || prev.colors,
          sizes: parseAttrArray(latestObj?.attributes, 'size') || prev.sizes,
          free_delivery: (latestObj as any)?.free_delivery ?? prev.free_delivery,
          in_stock: (latestObj as any)?.in_stock ?? prev.in_stock,
        } as ProductDraft));
      } catch (err) {
        // ignore - keep initial values
      }
    })();
    return () => {
      alive = false;
    };
  }, [init?.id]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;
    setLoading(true);
    try {
      // helpers: normalize update logic only

      const fetchLatestEdit = async (): Promise<LooseProduct | null> => {
        if (!prod.id) return null;
        try {
          return (await getSellerProductEditClient(prod.id)) as LooseProduct | null;
        } catch {
          return null;
        }
      };

      const buildUpdateBody = (
        draft: ProductDraft,
        initial: LooseProduct | undefined,
        latest: LooseProduct | null,
      ): Record<string, unknown> => {
        const attrsRaw = latest?.attributes ?? initial?.attributes;
        let latestAttrs: Record<string, unknown> | undefined;
        if (attrsRaw) {
          if (typeof attrsRaw === 'string') {
            try {
              const parsed = JSON.parse(attrsRaw);
              latestAttrs = parsed && typeof parsed === 'object' ? (parsed as any) : undefined;
            } catch {
              latestAttrs = undefined;
            }
          } else if (typeof attrsRaw === 'object') {
            latestAttrs = attrsRaw as any;
          }
        }
        const imageSource = (() => {
          const im = latest?.image ?? initial?.image;
          if (im && (typeof im === 'object' || Array.isArray(im))) return im;
          return [];
        })();
        return {
          id: draft.id,
          category_id: draft.category_id,
          seller_id: initial?.seller_id ?? initial?.seller?.id ?? latest?.seller_id ?? undefined,
          name: draft.name,
          slug:
            typeof initial?.slug === 'string'
              ? initial.slug
              : draft.name
                ? String(draft.name).toLowerCase().replace(/\s+/g, '-')
                : '',
          description: draft.description ?? '',
          price: Number(draft.price) || 0,
          stock: Number(draft.stock) || 0,
          sale_price: draft.sale_price ?? null,
          status: draft.status ?? 'active',
          sale_count: Number((initial as any)?.sale_count ?? (latest as any)?.sale_count ?? 0) || 0,
          review_count:
            Number((initial as any)?.review_count ?? (latest as any)?.review_count ?? 0) || 0,
          image: imageSource,
          top_today_sold: (initial as any)?.top_today_sold ?? (latest as any)?.top_today_sold ?? 0,
          top_monthly_sold:
            (initial as any)?.top_monthly_sold ?? (latest as any)?.top_monthly_sold ?? 0,
          free_delivery: !!draft.free_delivery,
          delivery_fee: draft.delivery_fee ?? 0,
          in_stock: !!draft.in_stock,
          point: Number((initial as any)?.point ?? (latest as any)?.point ?? 0) || 0,
          badge: (initial as any)?.badge ?? (latest as any)?.badge ?? 'none',
          attributes: latestAttrs ?? { color: draft.colors || [], size: draft.sizes || [] },
        } as Record<string, unknown>;
      };

      // Attempt user-provided onSubmit once
      let handled = false;
      if (onSubmit) {
        try {
          handled = !!(await onSubmit(prod));
          if (handled) success(prod.id ? 'Product updated' : 'Product created');
        } catch {
          handled = false;
        }
      }

      // Fallback to internal client helpers (edit-only)
      if (!handled) {
        if (!prod.id) {
          // Guard: this component should not be used for creation anymore
          success('Use Add dialog to create products');
        } else {
          const latestEdit = await fetchLatestEdit();
          const body = buildUpdateBody(prod, init, latestEdit);
          await call(updateProductClientJSON, prod.id, body);
          success('Product updated');
        }
      }
      setTimeout(() => router.push('/seller/products'), 300);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box component="form" onSubmit={handleSubmit} sx={{ maxWidth: 720 }}>
      <Snackbar
        open={toast.open}
        autoHideDuration={2000}
        onClose={() => closeToast()}
        anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
      >
        <Alert onClose={() => closeToast()} severity={toast.severity || 'success'} variant="filled">
          {toast.message}
        </Alert>
      </Snackbar>
      <Stack spacing={2}>
        <TextField label="Product Name" value={String(prod.name || '')} onChange={update('name')} />
        <Box sx={{ display: 'flex', gap: 1 }}>
          <TextField
            label="Price"
            type="number"
            value={String(prod.price || '')}
            onChange={update('price')}
            sx={{ flex: 1 }}
          />
          <TextField
            label="Stock"
            type="number"
            value={String(prod.stock ?? '')}
            onChange={update('stock')}
            sx={{ width: 120 }}
          />
          <TextField
            label="Sale Price"
            type="number"
            value={String(prod.sale_price || '')}
            onChange={update('sale_price')}
            sx={{ width: 140 }}
          />
        </Box>
        <FormControl>
          <InputLabel id="category-label">Category</InputLabel>
          <Select
            labelId="category-label"
            label="Category"
            value={prod.category_id ?? ''}
            onChange={(e) => {
              const v = e.target.value as unknown;
              // category ids can be numeric or string; coerce numeric-looking values to number
              const categoryId =
                typeof v === 'string' && /^\d+$/.test(v) ? Number(v) : (v as number | string);
              setProd({ ...prod, category_id: categoryId } as ProductDraft);
            }}
          >
            {categories.map((c) => (
              <MenuItem key={c.id} value={c.id}>
                {c.name}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
        <TextField
          label="Description"
          value={String(prod.description || '')}
          onChange={(e) => setProd({ ...prod, description: e.target.value })}
          multiline
          rows={4}
        />
        {/* Colors */}
        <TextField
          label="Add Color"
          placeholder="Press Enter to add"
          onKeyDown={(e) => {
            const input = e.target as HTMLInputElement;
            if (e.key === 'Enter' && input.value.trim()) {
              e.preventDefault();
              setProd({ ...prod, colors: [...(prod.colors || []), input.value.trim()] });
              input.value = '';
            }
          }}
        />
        <Stack direction="row" spacing={1} flexWrap="wrap">
          {(prod.colors || []).map((c, idx) => (
            <Chip
              key={`${c}-${idx}`}
              label={c}
              onDelete={() =>
                setProd({ ...prod, colors: (prod.colors || []).filter((_, i) => i !== idx) })
              }
            />
          ))}
        </Stack>
        {/* Sizes */}
        <TextField
          label="Add Size"
          placeholder="Press Enter to add"
          onKeyDown={(e) => {
            const input = e.target as HTMLInputElement;
            if (e.key === 'Enter' && input.value.trim()) {
              e.preventDefault();
              setProd({ ...prod, sizes: [...(prod.sizes || []), input.value.trim()] });
              input.value = '';
            }
          }}
        />
        <Stack direction="row" spacing={1} flexWrap="wrap">
          {(prod.sizes || []).map((s, idx) => (
            <Chip
              key={`${s}-${idx}`}
              label={s}
              onDelete={() =>
                setProd({ ...prod, sizes: (prod.sizes || []).filter((_, i) => i !== idx) })
              }
            />
          ))}
        </Stack>
        {/* Images */}
        <Stack direction="row" spacing={1} alignItems="center">
          <Button variant="outlined" component="label">
            Upload Images
            <input
              type="file"
              hidden
              multiple
              accept="image/*"
              onChange={(e) => {
                const files = Array.from(e.target.files || []);
                setProd({ ...prod, images: files });
              }}
            />
          </Button>
          {(prod.images || []).map((f, i) => (
            <Chip
              key={i}
              label={f.name}
              onDelete={() =>
                setProd({ ...prod, images: (prod.images || []).filter((_, idx) => idx !== i) })
              }
            />
          ))}
        </Stack>
        {/* Booleans */}
        <FormControlLabel
          control={
            <Checkbox
              checked={!!prod.free_delivery}
              onChange={(e) => setProd({ ...prod, free_delivery: e.target.checked })}
            />
          }
          label="Free Delivery"
        />
        <FormControlLabel
          control={
            <Checkbox
              checked={!!prod.in_stock}
              onChange={(e) => setProd({ ...prod, in_stock: e.target.checked })}
            />
          }
          label="In Stock"
        />
        <Button type="submit" variant="contained">
          Save Product
        </Button>
      </Stack>
    </Box>
  );
}
