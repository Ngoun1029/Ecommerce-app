// Shared CartItem type for global use
export type CartItem = {
  id: number;
  title: string;
  price: number;
  image: string;
  quantity: number;
  // Needed by backend for order creation
  // Optional seller id for order creation
  seller_id?: number; // Optional seller id for order creation
  // Optional attributes selection; we also support legacy `options` below
  attributes?: { color?: string[]; size?: string[] };
  options?: { color?: string; size?: string };
};
