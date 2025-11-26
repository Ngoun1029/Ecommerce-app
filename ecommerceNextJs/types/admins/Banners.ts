import { Metadata } from './MetaData';

export interface EditBannerRequest {
  product_id: number;
  status: string;
}

export interface Banner {
  id: number;
  product_id: number;
  product_name: string;
  product_image: string;
  status: string;
  created_at: string;
  updated_at: string;
}

export interface BannersResponse {
  status: string;
  data: Banner[];
  metadata: Metadata;
}
