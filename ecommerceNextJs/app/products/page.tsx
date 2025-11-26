import React from 'react';
import ProductInfiniteList from '@/components/product/ProductInfiniteList';
import FilterDrawer from '@/components/product/FilterDrawer';
import { getProductList, searchProducts } from '@/services/products';
import CategorySidebar from '@/components/home/CategorySidebar';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Link from 'next/link';
import { TextField, Button, Divider } from '@mui/material';

interface Props {
  searchParams?: Promise<{ [key: string]: string | undefined }>;
}

export default async function ProductsPage({ searchParams }: Props) {
  const sp = (await searchParams) || {};

  const page = Math.max(1, Number(sp.page || 1));
  const per_page = 16;

  const search = sp.search?.toString() || undefined;
  const category_id = sp.category_id?.toString() || undefined;
  // Normalize price query params: treat empty string as absent and coerce to numbers
  const rawMin = sp.min_price as any;
  const rawMax = sp.max_price as any;
  const min_price = rawMin != null && String(rawMin).length ? Number(rawMin) : undefined;
  const max_price = rawMax != null && String(rawMax).length ? Number(rawMax) : undefined;

  // Use mutable values for potential swap and later usage
  let minVal = min_price;
  let maxVal = max_price;
  if (minVal !== undefined && maxVal !== undefined && minVal > maxVal) {
    const _tmp = minVal;
    minVal = maxVal;
    maxVal = _tmp;
  }

  const hasFilters = Boolean(search || category_id || minVal !== undefined || maxVal !== undefined);

  const result = hasFilters
    ? await searchProducts({ search, category_id, min_price: minVal, max_price: maxVal, page, per_page })
    : await getProductList(page, per_page);

  const { products, metadata } = result;
  const currentPage = metadata?.current_page ?? page;
  const hasNext = metadata?.has_next_page ?? products.length >= per_page;
  const total = metadata?.total;

  const from = metadata?.from ?? 0;
  const to = metadata?.to ?? 0;

  const baseQs = new URLSearchParams();
  if (search) baseQs.set('search', search);
  if (category_id) baseQs.set('category_id', category_id);
  // Only set price params when they are present (allow 0)
  if (minVal !== undefined && minVal !== null && String(minVal).length) baseQs.set('min_price', String(minVal));
  if (maxVal !== undefined && maxVal !== null && String(maxVal).length) baseQs.set('max_price', String(maxVal));

  return (
    <>
      <Box
        sx={{
          px: { xs: 0, sm: 2, md: 4, lg: 10 },
          mt: 2,
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', md: '220px 1fr' }, // narrower sidebar
          gap: { xs: 2, md: 3 },
        }}
      >
        {/* Sidebar */}
        <Box
          sx={{
            bgcolor: 'background.paper',
            borderRadius: 3,
            display: { xs: 'none', md: 'flex' },
            flexDirection: 'column',
            gap: 2,
            minHeight: 420,
            width: { md: 220 },
          }}
        >
          <Typography variant="h6" sx={{ fontWeight: 600 }}>
            Filters
          </Typography>

          <CategorySidebar />

          <Divider sx={{ my: 1 }} />

          <Box component="form" method="get" action="/products">
            <input type="hidden" name="category_id" value={category_id || ''} />

            <TextField
              fullWidth
              variant="outlined"
              label="Min Price"
              name="min_price"
              type="number"
              defaultValue={minVal ?? ''}
              sx={{ mb: 2 }}
            />

            <TextField
              fullWidth
              variant="outlined"
              label="Max Price"
              name="max_price"
              type="number"
              defaultValue={maxVal ?? ''}
            />

            <Box sx={{ display: 'flex', gap: 1, mt: 2 }}>
              <Button variant="contained" color="primary" type="submit" fullWidth>
                Apply
              </Button>
              <Link href="/products" style={{ width: '100%' }}>
                <Button variant="outlined" fullWidth>
                  Clear
                </Button>
              </Link>
            </Box>
          </Box>
        </Box>

        {/* Main content */}
        <Box
          sx={{
            bgcolor: 'background.paper',
            borderRadius: 3,
            minHeight: 420,
          }}
        >
          {/* Mobile Top Controls */}
          <Typography variant="h6" sx={{ fontWeight: 600 }}>
            Products
          </Typography>
          <Box
            sx={{
              display: { xs: 'flex', md: 'none' },
              justifyContent: 'space-between',
              alignItems: 'stretch',
              mb: 2,
            }}
          >
            <FilterDrawer />
            <Typography variant="caption" color="text.secondary">
              {total ? `Showing ${from}-${to} of ${total}` : `Showing ${from}-${to}`}
            </Typography>
          </Box>

          <ProductInfiniteList
            key={baseQs.toString()}
            initialProducts={products}
            initialPage={currentPage}
            per_page={per_page}
            baseQs={baseQs.toString()}
            filterMin={minVal}
            filterMax={maxVal}
            initialHasNext={hasNext}
          />
        </Box>
      </Box>
    </>
  );
}
