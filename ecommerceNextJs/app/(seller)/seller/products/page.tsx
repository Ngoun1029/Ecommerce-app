import React from 'react';
import { getSellerProducts, searchSellerProducts } from '@/services/sellers/Products';
import { ProductsTable } from '@/components/seller';
import SellerProductInfiniteList from '@/components/seller/SellerProductInfiniteList';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';
import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button';
import Pagination from '@mui/material/Pagination';
import PaginationItem from '@mui/material/PaginationItem';
import Link from 'next/link';
import AddProductButton from '@/app/components/seller/AddProductButton';
import SellerSearchWithSuggestions from '@/app/components/seller/SellerSearchWithSuggestions';

interface Props {
  searchParams?: Promise<{ [key: string]: string | undefined }>; // keep parity with buyer page
}

export default async function SellerProductsPage({ searchParams }: Props) {
  const sp = (await searchParams) || {};
  const page = Math.max(1, Number(sp.page || 1));
  const per_page = Math.max(1, Number(sp.per_page || 16));

  const search = sp.search?.toString() || undefined;
  const category_id = sp.category_id?.toString() || undefined;
  const min_price = sp.min_price?.toString() || undefined;
  const max_price = sp.max_price?.toString() || undefined;

  const hasFilters = Boolean(search || category_id || min_price || max_price);

  const result = hasFilters
    ? await searchSellerProducts({
        search: search || '',
        category_id,
        min_price,
        max_price,
        page,
        per_page,
      })
    : await getSellerProducts(page, per_page);

  const products = (result.products as any[]) || [];
  const metadata: any = result.metadata || {};
  const currentPage = metadata?.current_page ?? page;
  const totalPages = metadata?.last_page ?? metadata?.total_pages ?? 1;

  // Build qs preserving active filters
  const baseQs = new URLSearchParams();
  if (search) baseQs.set('search', search);
  if (category_id) baseQs.set('category_id', String(category_id));
  if (min_price) baseQs.set('min_price', String(min_price));
  if (max_price) baseQs.set('max_price', String(max_price));

  return (
    <Box>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
        <Typography variant="h5" fontWeight={800}>
          Products
        </Typography>
        {/* Add Product launcher (client) */}
        <AddProductButton />
      </Box>

      {/* Suggestion dropdown (client) */}
      <SellerSearchWithSuggestions />


      {/* Infinite product list (client) using seller renderer */}
      <SellerProductInfiniteList
        initialProducts={products as any[]}
        initialPage={currentPage}
        per_page={per_page}
        baseQs={baseQs.toString()}
        initialHasNext={Boolean((metadata && metadata.has_next_page) ?? (products.length >= per_page))}
      />
    </Box>
  );
}
