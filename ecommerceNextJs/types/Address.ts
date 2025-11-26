// Prefer singular Address; keep legacy alias at bottom
export interface Address {
  id: number;
  user_id: number;
  address_line_1: string;
  address_line_2: string;
  city: string;
  // Some payloads use 'state'; older code used 'stats'. Support both.
  state?: string;
  stats?: string;
  country_code: string;
  postal_code: string;
  created_at: string;
  updated_at: string;
}

// Backward compatibility alias
export type Addresses = Address;
