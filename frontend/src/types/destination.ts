// Domain types for the frontend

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

export interface FilterState {
  city: string;
  category: string;
  search: string;
  sort: string;
  page: number;
}