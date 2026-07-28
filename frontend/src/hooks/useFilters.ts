import { useState, useCallback, useEffect, useRef } from 'react';
import type { FilterState } from '../types/destination';

interface UseFiltersReturn {
  filters: FilterState;
  searchInput: string;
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

const SEARCH_DEBOUNCE_MS = 300;

export function useFilters(initialFilters?: Partial<FilterState>): UseFiltersReturn {
  const [filters, setFilters] = useState<FilterState>({
    ...DEFAULT_FILTERS,
    ...initialFilters,
  });

  // searchInput: immediate value for the input field
  // filters.search: debounced value used for API calls
  const [searchInput, setSearchInput] = useState(filters.search);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }

    // Skip if already in sync (e.g. on clear or initial)
    if (searchInput === filters.search) {
      return;
    }

    debounceRef.current = setTimeout(() => {
      setFilters((prev) => ({ ...prev, search: searchInput, page: 1 }));
    }, SEARCH_DEBOUNCE_MS);

    return () => {
      if (debounceRef.current) {
        clearTimeout(debounceRef.current);
      }
    };
  }, [searchInput]); // eslint-disable-line react-hooks/exhaustive-deps

  const setCity = useCallback((city: string) => {
    setFilters((prev) => ({ ...prev, city, page: 1 }));
  }, []);

  const setCategory = useCallback((category: string) => {
    setFilters((prev) => ({ ...prev, category, page: 1 }));
  }, []);

  const setSearch = useCallback((search: string) => {
    setSearchInput(search);
    // If clearing, apply immediately without debounce
    if (search === '') {
      if (debounceRef.current) {
        clearTimeout(debounceRef.current);
        debounceRef.current = null;
      }
      setFilters((prev) => ({ ...prev, search: '', page: 1 }));
    }
  }, []);

  const setSort = useCallback((sort: string) => {
    setFilters((prev) => ({ ...prev, sort, page: 1 }));
  }, []);

  const setPage = useCallback((page: number) => {
    setFilters((prev) => ({ ...prev, page }));
  }, []);

  const resetFilters = useCallback(() => {
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
      debounceRef.current = null;
    }
    setSearchInput('');
    setFilters(DEFAULT_FILTERS);
  }, []);

  return { filters, searchInput, setCity, setCategory, setSearch, setSort, setPage, resetFilters };
}
