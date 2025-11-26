// Product.ts
export interface Product {
  id: number;
  category_id: number;
  seller_id: number;
  name: string; // API uses 'name' instead of 'title'
  slug: string;
  description: string;
  price: string; // API returns price as string
  stock: number;
  sale_price?: string; // API returns sale_price as string
  status?: string;
  sale_count?: number;
  review_count?: number;
  image: string | { [key: string]: string };
  top_today_sold?: number;
  top_monthly_sold?: number;
  free_delivery?: boolean;
  delivery_fee?: string;
  in_stock?: boolean;
  badge?: string;
  point?: number;
  attributes?: {
    color?: string[];
    size?: string[];
  };
  created_at?: string;
  updated_at?: string;
  seller?: {
    id: number;
    user_id: number;
    rating: number;
    status: number;
    balance: number;
    created_at: string;
    updated_at: string;
    user: {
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
    };
  };
  category?: {
    id: number;
    name: string;
    slug: string;
    icon: string;
    parent_id: number | null;
    created_at: string;
    updated_at: string;
  };
  // Keep backward compatibility for rating
  rating?: {
    rate: number;
    count: number;
  };
}

// Common list result shape for product endpoints
export interface ProductListResult {
  products: Product[];
  metadata?: {
    per_page?: number;
    current_page?: number;
    has_next_page?: boolean;
    from?: number;
    to?: number;
    total?: number;
    last_page?: number;
    total_pages?: number;
  };
}
