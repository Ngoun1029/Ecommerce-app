import { ProductDetail } from './Products';
import { Seller } from './Seller';

export interface OrderItems {
  product: ProductDetail;
  id: number;
  order_id: number;
  product_id: number;
  seller_id: number;
  quantity: number;
  price: string;
  sub_total: string;
  attributes: string;
  created_at: string;
  updated_at: string;
}

export interface OrderItemsDetailResponse {
  id: number;
  order_id: number;
  product_id: number;
  seller_id: number;
  quantity: number;
  price: string;
  sub_total: string;
  attributes: {
    color?: string[];
    size?: string[];
  };
  created_at: string;
  updated_at: string;
  product: ProductDetail;
  seller: Seller;
}
