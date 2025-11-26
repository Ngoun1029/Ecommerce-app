import { Addresses } from './Addresses';
import { Buyer } from './Buyers';
import { Metadata } from './MetaData';
import { OrderItems, OrderItemsDetailResponse } from './OrderItems';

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
  order_items: OrderItems[];
  buyer: Buyer;
  address: Addresses;
}

export interface OrdersDetail {
  id: number;
  buyer_id: number;
  status: string;
  total_amount: string;
  shipping_address_id: number;
  payment_status: string;
  payment_method: string;
  created_at: string;
  updated_at: string;
  order_item: OrderItemsDetailResponse[];
  buyer: Buyer;
  address: Addresses;
}
export interface OrderDetailResponse{
  verified: boolean;
  status: string;
  data: OrdersDetail;
}



export interface OrdersResponse {
  status: string;
  data: Order[];
  metadata: Metadata;
}

// Backward compatibility alias (some modules may still refer to `orders`)
export type orders = Order;
