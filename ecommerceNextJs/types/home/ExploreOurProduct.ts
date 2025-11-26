
export interface ExploreOurProduct {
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
  seller: {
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