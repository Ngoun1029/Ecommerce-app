
export interface BestSaleProduct {
  id: number;
  name: string;
  seller_id: number;
  seller: {
    id: number;
    user_id: number;
    created_at: string;
    updated_at: string;
  };
  category_id: number;
  category: {
    id: number;
    name: string;
    slug: string;
    icon: string | null;
    parent_id: number | null;
    created_at: string;
    updated_at: string;
  };
  slug: string;
  description: string;
  price: string;
  stock: number;
  sale_price: string;
  status: string;
  sale_count: number;
  review_count: number;
  image: string | string[] | Record<string, string>;
  free_delivery: boolean;
  delivery_fee: string;
  in_stock: boolean;
  badge: string;
  attributes: {
    color: string[];
    size: string[];
  };
  created_at: string;
  updated_at: string;
}