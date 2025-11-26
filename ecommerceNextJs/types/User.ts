export type UserRole = 'admin' | 'seller' | 'buyer';

export type User = {
  id: number | string;
  name?: string;
  gender?: 'male' | 'female' | 'other';
  email?: string;
  role?: UserRole;
  phone?: string;
  avatar_url?: string;
  // Wallet or account balance (for buyer/seller)
  balance?: number;
  created_at?: string;
  updated_at?: string;
};
// Re-export Address from types/Address for convenience
export type { Address } from './Address';

// Additional convenience aliases and richer shapes used across the app
export type BuyerProfile = {
  id?: number | string;
  user?: User & {
    full_name?: string;
    image?: string;
    dob?: string;
    phone?: string;
  };
  addresses?: any[];
  // raw payload passthrough
  [k: string]: any;
};

export type SellerProfile = {
  id?: number | string;
  user?: User & {
    full_name?: string;
    image?: string;
  };
  shop_name?: string;
  shop_slug?: string;
  logo_url?: string;
  banner_url?: string;
  description?: string;
  rating?: number;
  balance?: number;
  status?: string | number;
  [k: string]: any;
};

// Backwards-compatible fields occasionally used by normalize helpers
export type UserWithExtras = User & { full_name?: string; image?: string };

