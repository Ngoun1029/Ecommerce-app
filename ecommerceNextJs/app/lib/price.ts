import type { Product } from '@/types/Product';

function toNumber(v: unknown): number {
  if (typeof v === 'number') return v;
  if (typeof v === 'string' && v.trim().length) {
    const n = Number(v);
    if (!Number.isNaN(n)) return n;
  }
  return NaN;
}

/**
 * Returns the buyer/guest-facing price for a product.
 * Business rule: prefer sale_price when present; otherwise use base price.
 */
export function getDisplayPrice(p: Partial<Product> | { price?: unknown; sale_price?: unknown }): number {
  const sale = toNumber((p as any)?.sale_price);
  if (Number.isFinite(sale) && sale > 0) return sale;
  const base = toNumber((p as any)?.price);
  return Number.isFinite(base) ? base : 0;
}

/** Format a number as USD, e.g., 12.5 -> "$12.50" */
export function formatMoneyUSD(n: number): string {
  try {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(n);
  } catch {
    return `$${n.toFixed(2)}`;
  }
}
