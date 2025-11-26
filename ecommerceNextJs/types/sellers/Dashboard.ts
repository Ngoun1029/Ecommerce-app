
export interface Dashboard {
  totals: {
    products: number;
    orders: number;
    revenue: string;
  };
  daily: {
    orders: number;
    revenue: number;
  };
  weekly: {
    orders: number;
    revenue: number;
  };
  today_top_products: Array<{
    id: number;
    name: string;
  image: string | string[] | Record<string, string>;
    price: string;
    sale_price: string;
    total_qty: number;
  }>;
  weekly_top_products: Array<{
    id: number;
    name: string;
  image: string | string[] | Record<string, string>;
    price: string;
    sale_price: string;
    total_qty: number;
  }>;
  best_selling_product: {
    product_id: number;
    total_qty: number;
    product: {
      id: number;
      name: string;
  image: string | string[] | Record<string, string>;
      price: string;
      sale_price: string;
    };
  };
}