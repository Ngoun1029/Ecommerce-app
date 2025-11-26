// types/admins/Overview.ts

export interface OverviewResponse {
  verified: boolean;
  status: string;
  data: OverviewData;
}

export interface OverviewData {
  users: UsersStats;
  buyers: BuyersStats;
  sellers: SellersStats;
  charts: ChartsData;
  recent: RecentData;
}

export interface UsersStats {
  total: number;
  new_this_week: number;
  banned: number;
  unbanned: number;
}

export interface BuyersStats {
  total: number;
}

export interface SellersStats {
  total: number;
  pending_requests: number;
}

export interface ChartsData {
  user_growth: Record<string, number>; // date string => count
  buyer_growth: Record<string, number>; // date string => count
  seller_request_status: any[]; // empty array for now, can be typed more specifically if structure is known
}

export interface RecentData {
  users: RecentUser[];
  requests: any[]; // empty array for now, can type later if needed
}

export interface RecentUser {
  id: number;
  full_name: string;
  email: string;
  created_at: string; // ISO date string
}
