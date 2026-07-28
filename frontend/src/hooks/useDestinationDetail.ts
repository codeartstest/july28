import { useState, useEffect } from 'react';
import { getDestinationDetail } from '../api/destinations';
import type { DestinationDetail } from '../types/destination';

interface UseDestinationDetailReturn {
  destination: DestinationDetail | null;
  loading: boolean;
  error: string | null;
}

export function useDestinationDetail(id: string): UseDestinationDetailReturn {
  const [destination, setDestination] = useState<DestinationDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;

    const fetchData = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await getDestinationDetail(id);
        setDestination(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to fetch destination detail');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [id]);

  return { destination, loading, error };
}