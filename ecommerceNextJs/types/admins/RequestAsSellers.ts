import { Metadata } from './MetaData';
import { User } from './Users';

export interface RequestAsSellers {
  id: number;
  user_id: number;
  description: string;
  request_date: string;
  pending_status: string;
  created_at: string;
  updated_at: string;
  user: User;
}

export interface RequestAsSellersResponse {
  status: string;
  data: RequestAsSellers[];
  metadata: Metadata;
}
