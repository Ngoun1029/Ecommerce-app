import React from 'react';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';
import { ProductForm } from '@/components/seller';
import { getSellerProduct, getSellerProductEdit } from '@/services/sellers/Products';
import ImagesEditor from '@/components/seller/ImagesEditor';
import AttributesEditor from '@/components/seller/AttributesEditor';

type LooseProduct = Record<string, unknown> & {
  image?: Record<string, string> | string[] | string;
  attributes?: Record<string, unknown> | string;
};

export default async function EditProductPage({ params }: { params: { id: string } }) {
  const { id } = await params as unknown as { id: string };
  // Fetch richer edit schema (contains full attributes & image map) and basic product concurrently
  const [editData, product] = await Promise.all([getSellerProductEdit(id), getSellerProduct(id)]);

  // Extract canonical product-like object
  const dataRoot =
    editData && typeof editData === 'object' && 'data' in editData
      ? (editData as Record<string, unknown>).data
      : (editData as unknown);
  const data = dataRoot && typeof dataRoot === 'object' ? (dataRoot as LooseProduct) : undefined;
  const merged = {
    ...(product ?? {}),
    ...(data ?? {}),
  } as LooseProduct;

  // Normalize image map (keys: filenames, values: maybe relative paths)
  const toAbsolute = (u?: string) => {
    if (!u) return '';
    if (/^https?:\/\//i.test(u)) return u;
    const filesBase = process.env.NEXT_PUBLIC_FILES_BASE_URL || process.env.NEXT_PUBLIC_IMAGE_BASE || '';
    if (filesBase) return `${filesBase.replace(/\/+$/, '')}/${u.replace(/^\/+/, '')}`;
    const apiBase = process.env.NEXT_PUBLIC_BASE_URL || process.env.API_BASE_URL || '';
    if (apiBase) {
      const trimmed = apiBase.replace(/\/+$/, '');
      const origin = trimmed.endsWith('/api') ? trimmed.slice(0, -4) : trimmed;
      return `${origin}/${u.replace(/^\/+/, '')}`;
    }
    return u;
  };
  let imageMap: Record<string, string> | undefined;
  // Prefer product detail URLs (returned by getSellerProduct) for thumbnails because
  // the edit payload (`products-edit`) sometimes contains only image keys. Fall back
  // to the edit payload image map when detail URLs are not available.
  if (product?.image && typeof product.image === 'object' && !Array.isArray(product.image)) {
    // product.image typically contains usable URLs/paths
    imageMap = Object.entries(product.image as Record<string, string>).reduce(
      (acc, [k, v]) => {
        if (typeof v === 'string') {
          acc[k] = toAbsolute(v);
        }
        return acc;
      },
      {} as Record<string, string>,
    );
  } else if (merged?.image && typeof merged.image === 'object' && !Array.isArray(merged.image)) {
    imageMap = Object.entries(merged.image as Record<string, string>).reduce(
      (acc, [k, v]) => {
        if (typeof v === 'string') {
          acc[k] = toAbsolute(v);
        }
        return acc;
      },
      {} as Record<string, string>,
    );
  }

  const attributesRaw = merged?.attributes ?? { color: [], size: [] };
  const attributes =
    typeof attributesRaw === 'string'
      ? { color: [], size: [] }
      : (attributesRaw as { color?: string[]; size?: string[] });
  // Simple server component cannot hold client state; editors will fetch fresh data client-side via onUpdated.
  return (
    <Box>
      <Typography variant="h5" fontWeight={800} sx={{ mb: 2 }}>
        Edit Product #{id}
      </Typography>
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', lg: '2fr 1fr' }, gap: 2 }}>
        {/* Pass only serializable initial data. Remove onSubmit to avoid server->client function prop error. */}
        <ProductForm initial={(merged as Partial<import('@/types/Product').Product>) ?? { id: Number(id) }} />
        <Box sx={{ display: 'grid', gap: 2, alignContent: 'start' }}>
          <ImagesEditor
            id={id}
            keys={
              merged?.image && typeof merged.image === 'object' && !Array.isArray(merged.image)
                ? (merged.image as Record<string, string>)
                : undefined
            }
            urls={imageMap}
          />
          <AttributesEditor id={id} initial={attributes} />
        </Box>
      </Box>
    </Box>
  );
}
