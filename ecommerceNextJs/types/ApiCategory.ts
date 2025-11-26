import type { Category } from '@/types/Category';

export type ApiCategory = Record<string, unknown> & {
  id?: number | string;
  name?: string;
  slug?: string;
  icon?: string | null;
  parent_id?: number | string | null;
  created_at?: string;
  updated_at?: string;
};

const toNum = (v: unknown, d = 0): number => {
  if (typeof v === 'number') return v;
  if (typeof v === 'string') {
    const n = Number(v);
    return Number.isFinite(n) ? n : d;
  }
  return d;
};

export function normalizeApiCategory(x: unknown): Category {
  const o = x && typeof x === 'object' ? (x as ApiCategory) : {};
  return {
    id: toNum(o.id),
    name: typeof o.name === 'string' ? o.name : '',
    slug: typeof o.slug === 'string' ? o.slug : '',
    icon: typeof o.icon === 'string' || o.icon === null ? o.icon : null,
    parent_id: o.parent_id === null ? null : toNum(o.parent_id ?? null),
    created_at: typeof o.created_at === 'string' ? o.created_at : '',
    updated_at: typeof o.updated_at === 'string' ? o.updated_at : '',
  };
}

export function normalizeApiCategoryList(data: unknown): Category[] {
  let list: unknown[] = [];
  if (Array.isArray(data)) list = data as unknown[];
  else if (
    data &&
    typeof data === 'object' &&
    Array.isArray((data as Record<string, unknown>)['data'])
  )
    list = (data as Record<string, unknown>)['data'] as unknown[];
  return list.map(normalizeApiCategory);
}
