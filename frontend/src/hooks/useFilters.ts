import { useState, useCallback } from 'react';
import type { FilterState } from '../types/destination';

interface UseFiltersReturn {
  filters: FilterState;
  setCity: (city: string) => void;
  setCategory: (category: string) => void;
  setSearch: (search: string) => void;
  setSort: (sort: string) => void;
  setPage: (page: number) => void;
  resetFilters: () => void;
}

const DEFAULT_FILTERS: FilterState = {
  city: '',
  category: '',
  search: '',
  sort: '',
  page: 1,
};

export function useFilters(initialFilters?: Partial<FilterState>): UseFiltersReturn {
  const [filters, setFilters] = useState<FilterState>({
    ...DEFAULT_FILTERS,
    ...initialFilters,
  });

  const setCity = useCallback((city: string) => {
    setFilters((prev) => ({ ...prev, city, page: 1 }));
  }, []);

  const setCategory = useCallback((category: string) => {
    setFilters((prev) => ({ ...prev, category, page: 1 }));
  }, []);

  const setSearch = useCallback((search: string) => {
    setFilters((prev) => ({ ...prev, search, page: 1 }));
  }, []);

  const setSort = useCallback((sort: string) => {
    setFilters((prev) => ({ ...prev, sort, page: 1 }));
  }, []);

  const setPage = useCallback((page: number) => {
    setFilters((prev) => ({ ...prev, page }));
  }, []);

  const resetFilters = useCallback(() => {
    setFilters(DEFAULT_FILTERS);
  }, []);

  return { filters, setCity, setCategory, setSearch, setSort, setPage, resetFilters };
}