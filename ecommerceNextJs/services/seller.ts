"use server";

import { apiRequest } from '@/lib/request';
import { getAuthHeaders } from './_auth';
import { normalizeApiProductList } from '@/types/ApiProduct';

export async function getSellerProfile(sellerId: string | number): Promise<any | null> {
  if (!sellerId) return null;
  const path = `/seller-profile/${sellerId}`;
  const baseHeaders = { Accept: 'application/json' };
  try {
    // Try unauthenticated first (seller profiles are often public)
    const res = await apiRequest<any>(path, {
      headers: baseHeaders,
      revalidate: 300,
      suppressError: true,
      fallback: null,
    });
    return (res as any)?.data ?? res;
  } catch (e) {
    // Fallback: try with auth headers (some APIs require auth)
    try {
      const headers = await getAuthHeaders(baseHeaders);
      const res2 = await apiRequest<any>(path, {
        headers,
        revalidate: 300,
        suppressError: true,
        fallback: null,
      });
      return (res2 as any)?.data ?? res2;
    } catch {
      return null;
    }
  }
}

export async function getSellerProducts(sellerId: string | number, page = 1, per_page = 12): Promise<{ items: any[]; metadata?: any }> {
  if (!sellerId) return { items: [], metadata: null };
  const params = new URLSearchParams({ page: String(page), per_page: String(per_page) });
  const path = `/seller-profile/product-list/${sellerId}?${params.toString()}`;
  const baseHeaders = { Accept: 'application/json' };
  try {
    const res = await apiRequest<any>(path, {
      headers: baseHeaders,
      revalidate: 120,
      suppressError: true,
      fallback: { data: [], metadata: null },
    });
    const data = (res as any)?.data ?? (res as any)?.items ?? res;
    const metadata = (res as any)?.metadata ?? (res as any)?.meta ?? null;
    return { items: Array.isArray(data) ? normalizeApiProductList(data) : [], metadata };
  } catch (e) {
    // Try with auth headers as a fallback
    try {
      const headers = await getAuthHeaders(baseHeaders);
      const res2 = await apiRequest<any>(path, {
        headers,
        revalidate: 120,
        suppressError: true,
        fallback: { data: [], metadata: null },
      });
      const data2 = (res2 as any)?.data ?? (res2 as any)?.items ?? res2;
      const metadata2 = (res2 as any)?.metadata ?? (res2 as any)?.meta ?? null;
      return { items: Array.isArray(data2) ? normalizeApiProductList(data2) : [], metadata: metadata2 };
    } catch {
      return { items: [], metadata: null };
    }
  }
}
