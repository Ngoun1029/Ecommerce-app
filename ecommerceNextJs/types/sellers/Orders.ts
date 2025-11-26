
import { Metadata } from './MetaData';

export interface SellerOrderItem {
  id: number;
  order_id: number;
  product_id: number;
  seller_id: number;
  quantity: number;
  price: string;
  sub_total: string;
  attributes: string; // JSON string, e.g. '{"color":["Beige"],"size":["L"]}'
  created_at: string;
  updated_at: string;
  order: SellerOrder;
  product: SellerProduct;
}
// order response
export interface OrdersResponse {
  status: string;
  data: SellerOrderItem[];
  metadata: Metadata;
}


export interface SellerOrder {
  id: number;
  buyer_id: number;
  status: string;
  total_amount: string;
  shipping_address_id: number;
  payment_status: string;
  created_at: string;
  updated_at: string;
  payment_method: string | null;
  buyer: SellerBuyer;
}

export interface SellerBuyer {
  id: number;
  user_id: number;
  loyalty_points: number;
  created_at: string;
  updated_at: string;
  balance: number;
  user: SellerUser;
}

export interface SellerUser {
  id: number;
  full_name: string;
  email: string;
  gender: string;
  email_verified_at: string;
  email_verify: boolean;
  image: string;
  phone: string;
  dob: string;
  status: string;
  role_id: number;
  created_at: string;
  updated_at: string;
}

export interface SellerProduct {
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
}