export interface Seller {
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
}
