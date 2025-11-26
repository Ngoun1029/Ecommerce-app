import { Metadata } from './MetaData';

export interface AddRolePayload {
  name: string;
  description: string;
}

export interface EditRolePayload {
  id: number;
  name: string;
  description: string;
}

export interface Role {
  id: number;
  name: string;
  description: string;
  created_at: string;
  updated_at: string;
}

export interface RolesResponse {
  status: string;
  data: Role[];
  metadata: Metadata;
}
