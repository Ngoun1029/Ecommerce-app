import { Address, User } from './User';
import { Product } from './Product';

export interface OrderItem {
  product: Product;
  quantity: number;
  price: number; // unit price at time of order
}


export interface Order {
  id: number;
  buyer_id: number;
  status: string;
  total_amount: string;
  shipping_address_id: number;
  payment_status: string;
  payment_method: string;
  created_at: string;
  updated_at: string;
  order_items?: OrderItem[];
}
