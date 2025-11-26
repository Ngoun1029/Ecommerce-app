"use server";

import { apiRequest } from '@/lib/request';
import { normalizeApiProduct, normalizeApiProductList } from '@/types/ApiProduct';
import type { Product, ProductListResult } from '@/types/Product';
import type { Category } from '@/types/Category';

// Normalize categories defensively to a common shape
function normalizeCategories(input: unknown): Category[] {
  const arr = Array.isArray((input as any)?.data)
    ? ((input as any).data as unknown[])
    : Array.isArray(input)
      ? (input as unknown[])
      : [];
  return arr
    .map((x) => (x && typeof x === 'object' ? (x as Record<string, unknown>) : {}))
    .map((o) => ({
      id: typeof o.id === 'number' ? o.id : Number(o.id ?? 0) || 0,
      name: typeof o.name === 'string' ? o.name : String(o.name ?? ''),
      slug: typeof o.slug === 'string' ? o.slug : String(o.slug ?? ''),
      icon:
        o.icon == null
          ? null
          : typeof o.icon === 'string'
            ? o.icon
            : String(o.icon ?? ''),
      parent_id:
        o.parent_id == null
          ? null
          : typeof o.parent_id === 'number'
            ? o.parent_id
            : Number(o.parent_id ?? 0) || null,
      created_at: typeof o.created_at === 'string' ? o.created_at : String(o.created_at ?? ''),
      updated_at: typeof o.updated_at === 'string' ? o.updated_at : String(o.updated_at ?? ''),
    }));
}

// Banners: returns an array (shape not strictly enforced by UI)
export async function homeBanners(revalidate = 300): Promise<unknown[]> {
  const paths = ['/home/banners', '/banners'];
  for (const p of paths) {
    try {
      const res = await apiRequest<unknown>(p, {
        headers: { Accept: 'application/json' },
        revalidate,
        suppressError: true,
        fallback: { data: [] },
      });
      const data = (res as any)?.data ?? res;
      return Array.isArray(data) ? data : [];
    } catch {}
  }
  return [];
}

// Category list for home page
export async function homeCategory(revalidate = 300): Promise<Category[]> {
  const paths = ['/home/category', '/categories'];
  for (const p of paths) {
    try {
      const res = await apiRequest<unknown>(p, {
        headers: { Accept: 'application/json' },
        revalidate,
        suppressError: true,
        fallback: { data: [] },
      });
      return normalizeCategories(res);
    } catch {}
  }
  return [];
}

// Helpers to read a product array from various possible response shapes
function normalizeProductsArray(input: unknown): Product[] {
  return normalizeApiProductList(input);
}

// Flash deals / Top sale today
export async function homeTopSaleToday(revalidate = 60): Promise<Product[]> {
  const paths = ['/home/top-sale-today', '/product/top-sale-today-list'];
  for (const p of paths) {
    try {
      const res = await apiRequest<unknown>(p, {
        headers: { Accept: 'application/json' },
        revalidate,
        suppressError: true,
        fallback: { data: [] },
      });
      return normalizeProductsArray(res);
    } catch {}
  }
  return [];
}

// Best selling products
export async function homeBestSellingProduct(revalidate = 180): Promise<Product[]> {
  const paths = ['/home/best-selling-product', '/product/best-sell-product-list'];
  for (const p of paths) {
    try {
      const res = await apiRequest<unknown>(p, {
        headers: { Accept: 'application/json' },
        revalidate,
        suppressError: true,
        fallback: { data: [] },
      });
      return normalizeProductsArray(res);
    } catch {}
  }
  return [];
}

// Explore our products
export async function homeExploreOurProduct(revalidate = 60): Promise<Product[]> {
  const paths = ['/home/explore-our-product', '/product/explore-our-product-list'];
  for (const p of paths) {
    try {
      const res = await apiRequest<unknown>(p, {
        headers: { Accept: 'application/json' },
        revalidate,
        suppressError: true,
        fallback: { data: [] },
      });
      return normalizeProductsArray(res);
    } catch {}
  }
  return [];
}

// Top rated products (legacy route expectation). Attempts multiple fallback endpoints.
export async function getHomeTopRated(revalidate = 180): Promise<Product[]> {
  const paths = ['/home/top-rated', '/product/top-rated-list', '/product/top-rated'];
  for (const p of paths) {
    try {
      const res = await apiRequest<unknown>(p, {
        headers: { Accept: 'application/json' },
        revalidate,
        suppressError: true,
        fallback: { data: [] },
      });
      return normalizeProductsArray(res);
    } catch {}
  }
  return [];
}

// Extract metadata from various possible response shapes
function extractMetadata(res: unknown): ProductListResult['metadata'] | undefined {
  if (!res || typeof res !== 'object') return undefined;
  const o = res as Record<string, any>;
  const m = (o.metadata || o.meta) as any | undefined;
  if (m && typeof m === 'object') return m as ProductListResult['metadata'];
  return undefined;
}

export async function getProductList(page = 1, per_page = 15): Promise<ProductListResult> {
  const params = new URLSearchParams({ page: String(page), per_page: String(per_page) });
  try {
    const res = await apiRequest<unknown>('/product/list?' + params.toString(), {
      headers: { Accept: 'application/json' },
      revalidate: 30,
      suppressError: true,
      fallback: { data: [], metadata: null },
    });
    const products: Product[] = normalizeApiProductList(res);
    const metadata = extractMetadata(res);
    return { products, metadata };
  } catch {
    return { products: [], metadata: undefined };
  }
}

export async function getProductById(id: number | string): Promise<Product | null> {
  const candidates = [`/product/detail/${id}`, `/product/${id}`];
  for (const p of candidates) {
    try {
      const res = await apiRequest<unknown>(p, {
        headers: { Accept: 'application/json' },
        revalidate: 30,
        suppressError: true,
        fallback: null,
      });
      const data = (res as any)?.data ?? res;
      if (!data) continue;
      return normalizeApiProduct(data);
    } catch {}
  }
  return null;
}

export async function searchProducts({
  search,
  category_id,
  min_price,
  max_price,
  page = 1,
  per_page = 16,
}: {
  search?: string;
  category_id?: string | number;
  min_price?: string | number;
  max_price?: string | number;
  page?: number;
  per_page?: number;
}): Promise<ProductListResult> {
  const qs = new URLSearchParams();
  qs.set('page', String(page));
  qs.set('per_page', String(per_page));
  if (search) qs.set('search', String(search));
  if (category_id !== undefined && category_id !== null && String(category_id).length)
    qs.set('category_id', String(category_id));
  if (min_price !== undefined && min_price !== null && String(min_price).length)
    qs.set('min_price', String(min_price));
  if (max_price !== undefined && max_price !== null && String(max_price).length)
    qs.set('max_price', String(max_price));

  try {
    const res = await apiRequest<unknown>('/product/search?' + qs.toString(), {
      headers: { Accept: 'application/json' },
      revalidate: 30,
      suppressError: true,
      fallback: { data: [], metadata: null },
    });
    const products: Product[] = normalizeApiProductList(res);
    const metadata = extractMetadata(res);
    return { products, metadata };
  } catch {
    return { products: [], metadata: undefined };
  }
}


