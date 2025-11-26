import { Metadata } from './MetaData';
import { Role } from './Roles';

// User model
export interface User {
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
  role: Role;
}

export interface UsersResponse {
  status: string;
  data: User[];
  metadata: Metadata;
}
