import { Metadata } from './MetaData';
import { User } from './Users';

export interface Seller {
  id: number | string;
  user_id: number | string;
  rating: number;
  // Some APIs return 0/1, others boolean; allow both
  status: number | boolean;
  balance: number;
  created_at?: string;
  updated_at?: string;
  user: User;
}

export interface SellersResponse {
  status: string;
  data: Seller[];
  metadata: Metadata;
}
