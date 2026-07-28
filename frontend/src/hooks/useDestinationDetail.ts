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

    const controller = new AbortController();

    const fetchData = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await getDestinationDetail(id, controller.signal);
        setDestination(data);
      } catch (err) {
        // Ignore aborted requests
        if (err instanceof DOMException && err.name === 'AbortError') return;
        if (controller.signal.aborted) return;
        setError(err instanceof Error ? err.message : 'Failed to fetch destination detail');
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchData();

    return () => {
      controller.abort();
    };
  }, [id]);

  return { destination, loading, error };
}
