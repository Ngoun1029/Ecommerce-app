// Types for wallet top-ups

export type TopUpStatus = 'success' | 'failed' | 'pending' | string;

export type TopUp = {
  id: number;
  user_id: number;
  amount: number;
  previous_balance: number;
  new_balance: number;
  payment_method: string; // e.g., "system", "stripe", "paypal"
  transaction_id: string; // reference code
  status: TopUpStatus;
  note?: string;
  created_at: string; // ISO timestamp
  updated_at: string; // ISO timestamp
};

export type TopUpMetadata = {
  per_page: number;
  current_page: number;
  has_next_page: boolean;
  from: number;
  to: number;
};

export type TopUpListResponse = {
  verified: boolean;
  status: 'success' | 'error' | string;
  data: TopUp[];
  metadata: TopUpMetadata;
};

export type TopUpDetailResponse = {
  verified: boolean;
  status: 'success' | 'error' | string;
  data: TopUp;
};

export type TopUpListParams = {
  per_page?: number;
  page?: number;
};
