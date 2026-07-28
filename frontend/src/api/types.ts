// Re-import domain types (single source of truth: types/destination.ts)
import type { DestinationSummary, DestinationDetail, FilterState } from '../types/destination';

// Re-export domain types for convenience
export type { DestinationSummary, DestinationDetail, FilterState };

// API-specific types not in domain layer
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
