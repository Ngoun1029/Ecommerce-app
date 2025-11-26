import { Metadata } from "./MetaData";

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
  image: string | string[] | Record<string, string>;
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
  category: {
    id: number;
    name: string;
    slug: string;
    icon: string | null;
    parent_id: number | null;
    created_at: string;
    updated_at: string;
  };
}

// Draft payload for creating a product from seller UI
export interface AddProduct {
  category_id: number | string;
  name: string;
  description?: string;
  price: number | string;
  stock: number;
  sale_price?: number | string;
  status?: string;
  free_delivery?: boolean;
  delivery_fee?: number | string;
  in_stock?: boolean;
  point?: number;
  images?: File[];
  colors?: string[];
  sizes?: string[];
}

export interface ProductsResponse {
  status: string;
  data: Product[];
  metadata: Metadata;
}

