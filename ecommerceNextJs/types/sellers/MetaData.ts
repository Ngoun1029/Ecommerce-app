export interface Metadata {
  per_page: number;
  current_page: number;
  has_next_page: boolean;
  from: number;
  to: number;
  // Common extras some endpoints include
  total?: number;
  last_page?: number;
  total_pages?: number;
}
