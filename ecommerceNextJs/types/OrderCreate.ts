// DTO types for creating buyer orders (separate from domain Order model)
export type OrderItemAttributes = Record<string, string[] | string>;

export interface CreateOrderItem {
  product_id: number | string;
  seller_id: number | string;
  quantity: number;
  price: number;
  attributes?: OrderItemAttributes;
}

export interface CreateBuyerOrderPayload {
  // Backend examples: 'pending'
  status?: string;
  // Backend examples: 'unpaid', 'paid'
  payment_status?: string;
  // Backend examples: 'cod'
  payment_method?: string;
  order_items: CreateOrderItem[];
}
