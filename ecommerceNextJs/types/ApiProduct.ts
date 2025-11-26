import type { Product } from '@/types/Product';

const isRecord = (x: unknown): x is Record<string, unknown> => x !== null && typeof x === 'object';
const getData = <T = unknown>(res: unknown): T | undefined =>
  isRecord(res) && 'data' in res ? ((res as Record<string, unknown>)['data'] as T) : undefined;
const parseAttributes = (a: unknown): Product['attributes'] | undefined => {
  if (!a) return undefined;
  if (typeof a === 'string') {
    try {
      const parsed = JSON.parse(a);
      return isRecord(parsed) ? (parsed as Product['attributes']) : undefined;
    } catch {
      return undefined;
    }
  }
  if (isRecord(a)) return a as Product['attributes'];
  return undefined;
};

const toNum = (v: unknown, d = 0): number => {
  if (typeof v === 'number') return v;
  if (typeof v === 'string') {
    const n = Number(v);
    return Number.isFinite(n) ? n : d;
  }
  return d;
};
const toStr = (v: unknown, d = ''): string =>
  typeof v === 'string' ? v : typeof v === 'number' ? String(v) : d;
const pickStr = (o: Record<string, unknown>, keys: string[]): string | undefined => {
  for (const k of keys) {
    const v = o[k];
    if (typeof v === 'string' && v) return v;
  }
  return undefined;
};

export function normalizeApiProduct(x: unknown): Product {
  const o = x && typeof x === 'object' ? (x as Record<string, unknown>) : {};

  const id = toNum(o.id);
  const category_id = toNum(o.category_id);
  const seller_id = toNum(o.seller_id);
  const name = pickStr(o, ['name', 'title']) ?? '';
  const slug = toStr(o.slug);
  const description = toStr(o.description);
  const price = toStr(o.price);
  const stock = toNum(o.stock);
  const sale_price = o.sale_price !== undefined ? toStr(o.sale_price) : undefined;

  let image: Product['image'] = '';
  if (typeof o.image === 'string') image = o.image;
  else if (o.image && typeof o.image === 'object') image = o.image as Record<string, string>;

  const status = typeof o.status === 'string' ? o.status : undefined;
  const sale_count = o.sale_count !== undefined ? toNum(o.sale_count, 0) : undefined;
  const review_count = o.review_count !== undefined ? toNum(o.review_count, 0) : undefined;
  const top_today_sold = o.top_today_sold !== undefined ? toNum(o.top_today_sold, 0) : undefined;
  const top_monthly_sold =
    o.top_monthly_sold !== undefined ? toNum(o.top_monthly_sold, 0) : undefined;
  const delivery_fee = o.delivery_fee !== undefined ? toStr(o.delivery_fee) : undefined;
  const point = o.point !== undefined ? toNum(o.point, 0) : undefined;
  const free_delivery = typeof o.free_delivery === 'boolean' ? o.free_delivery : undefined;
  const in_stock = typeof o.in_stock === 'boolean' ? o.in_stock : undefined;
  const badge = typeof o.badge === 'string' ? o.badge : undefined;

  let rating: Product['rating'] | undefined;
  if (isRecord(o.rating)) {
    const r = o.rating as Record<string, unknown>;
    if ('rate' in r || 'count' in r) {
      rating = { rate: toNum(r.rate, 0), count: toNum(r.count, 0) };
    }
  } else if (typeof o.rating === 'number') {
    rating = { rate: toNum(o.rating, 0), count: 0 };
  }

  return {
    id,
    category_id,
    seller_id,
    name,
    slug,
    description,
    price,
    stock,
    sale_price,
    status,
    sale_count,
    review_count,
    image,
    top_today_sold,
    top_monthly_sold,
    free_delivery,
    delivery_fee,
    in_stock,
    badge,
    point,
    attributes: parseAttributes(o.attributes) ?? undefined,
    created_at: typeof o.created_at === 'string' ? o.created_at : undefined,
    updated_at: typeof o.updated_at === 'string' ? o.updated_at : undefined,
    seller: isRecord(o.seller) ? (o.seller as unknown as Product['seller']) : undefined,
    category: isRecord(o.category) ? (o.category as unknown as Product['category']) : undefined,
    rating,
  };
}

export function normalizeApiProductList(data: unknown): Product[] {
  const list = Array.isArray(data)
    ? (data as unknown[])
    : isRecord(data) && Array.isArray((data as Record<string, unknown>)['data'])
      ? ((data as Record<string, unknown>)['data'] as unknown[])
      : (getData<unknown[]>(data) ?? []);
  return list.map(normalizeApiProduct);
}
