import { Category } from './Categories';
import { Metadata } from './MetaData';
import { Seller } from './Seller';

export interface ProductDetail {
  id: number;
  category_id: number;
  seller_id: number;
  name: string;
  slug: string;
  description: string;
  price: string;
  stock: number;
  sale_price: string;
  status: string;
  sale_count: number;
  review_count: number;
  image: Record<string, string>;
  top_today_sold: number;
  top_monthly_sold: number;
  free_delivery: boolean;
  delivery_fee: string;
  in_stock: boolean;
  badge: string;
  point: number;
  attributes: {
    color: string[];
    size: string[];
  };
  created_at: string;
  updated_at: string;
  category: Category;
  seller: Seller;
}

export interface Product {
  id: number;
  category_id: number;
  seller_id: number;
  name: string;
  slug: string;
  description: string;
  price: string;
  stock: number;
  sale_price: string;
  status: string;
  sale_count: number;
  review_count: number;
  image: string;
  top_today_sold: number;
  top_monthly_sold: number;
  free_delivery: boolean;
  delivery_fee: string;
  in_stock: boolean;
  badge: string;
  point: number;
  attributes: {
    color: string[];
    size: string[];
  };
  created_at: string;
  updated_at: string;
  category: Category;
  seller: Seller;
}

export type BadgeType = 'none' | 'top_sale' | 'best_selling' | 'new_arrival';

export interface ProductsResponse {
  status: string;
  data: Product[];
  metadata: Metadata;
}

export interface ProductsDetailResponse {
  status: string;
  data: ProductDetail;
}
