import type { Product } from '@/types/Product';

// Public-safe product payload for client consumption
export interface PublicProduct {
  id: number;
  name: string;
  slug: string;
  price: string;
  image: string | { [key: string]: string };
  sale_price?: string;
  in_stock?: boolean;
  badge?: string;
  category?: {
    id: number;
    name: string;
    slug: string;
  };
  rating?: {
    rate: number;
    count: number;
  };
}

export function toPublicProduct(p: Product): PublicProduct {
  return {
    id: p.id,
    name: p.name,
    slug: p.slug,
    price: p.price,
    image: p.image,
    sale_price: p.sale_price,
    in_stock: p.in_stock,
    badge: p.badge,
    category: p.category
      ? {
          id: p.category.id,
          name: p.category.name,
          slug: p.category.slug,
        }
      : undefined,
    rating: p.rating
      ? {
          rate: p.rating.rate,
          count: p.rating.count,
        }
      : undefined,
  };
}
