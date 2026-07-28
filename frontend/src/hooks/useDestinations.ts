import { useState, useEffect, useCallback } from 'react';
import { getDestinations } from '../api/destinations';
import type { DestinationSummary } from '../types/destination';

interface UseDestinationsReturn {
  destinations: DestinationSummary[];
  total: number;
  page: number;
  limit: number;
  loading: boolean;
  error: string | null;
  refetch: () => void;
}

interface UseDestinationsParams {
  page?: number;
  limit?: number;
  city?: string;
  category?: string;
  search?: string;
  sort?: string;
}

export function useDestinations(params: UseDestinationsParams = {}): UseDestinationsReturn {
  const [destinations, setDestinations] = useState<DestinationSummary[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(params.page || 1);
  const [limit, setLimit] = useState(params.limit || 20);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async (signal?: AbortSignal) => {
    setLoading(true);
    setError(null);
    try {
      const response = await getDestinations(params, signal);
      setDestinations(response.destinations);
      setTotal(response.total);
      setPage(response.page);
      setLimit(response.limit);
    } catch (err) {
      // Ignore aborted requests
      if (err instanceof DOMException && err.name === 'AbortError') return;
      if (signal?.aborted) return;
      setError(err instanceof Error ? err.message : 'Failed to fetch destinations');
    } finally {
      // Only clear loading if not aborted
      if (!signal?.aborted) {
        setLoading(false);
      }
    }
  }, [params.page, params.limit, params.city, params.category, params.search, params.sort]);

  useEffect(() => {
    const controller = new AbortController();
    fetchData(controller.signal);
    return () => {
      controller.abort();
    };
  }, [fetchData]);

  return { destinations, total, page, limit, loading, error, refetch: () => fetchData() };
}
