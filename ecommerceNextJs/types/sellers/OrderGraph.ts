
export interface OrderGraph {
  daily: {
    date: string;
    order_count: number;
    revenue: string;
  }[];
  weekly: {
    week_start: string;
    order_count: number;
    revenue: string;
  }[];
  monthly: {
    month_start: string;
    order_count: number;
    revenue: string;
  }[];
}