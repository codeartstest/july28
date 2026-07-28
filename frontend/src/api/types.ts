// TypeScript interfaces matching backend Pydantic schemas

export interface DestinationSummary {
  id: string;
  name: string;
  city: string;
  category: string;
  short_description: string;
  rating: number;
  images: string[];
}

export interface DestinationDetail {
  id: string;
  name: string;
  city: string;
  category: string;
  description: string;
  short_description: string;
  rating: number;
  images: string[];
  latitude: number | null;
  longitude: number | null;
  created_at: string;
  updated_at: string;
}

export interface DestinationListResponse {
  destinations: DestinationSummary[];
  total: number;
  page: number;
  limit: number;
}

export interface ErrorDetail {
  code: string;
  message: string;
  details: FieldError[];
}

export interface FieldError {
  field: string;
  message: string;
}

export interface ErrorResponse {
  error: ErrorDetail;
}

export interface DestinationListParams {
  page?: number;
  limit?: number;
  city?: string;
  category?: string;
  search?: string;
  sort?: string;
}