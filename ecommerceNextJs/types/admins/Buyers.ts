import { Metadata } from './MetaData';
import { User } from './Users';

export interface Buyer {
  id: number | string;
  user_id: number | string;
  loyalty_points: number;
  created_at?: string;
  updated_at?: string;
  user: User;
}

export interface BuyersResponse {
  status: string;
  data: Buyer[];
  metadata: Metadata;
}
