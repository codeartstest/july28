import { renderHook, act } from '@testing-library/react';
import { useFilters } from '../useFilters';

describe('useFilters', () => {
  it('returns default filter values', () => {
    const { result } = renderHook(() => useFilters());
    expect(result.current.filters).toEqual({
      city: '',
      category: '',
      search: '',
      sort: '',
      page: 1,
    });
  });

  it('accepts initial filter values', () => {
    const { result } = renderHook(() =>
      useFilters({ city: 'Istanbul', category: 'Historical' })
    );
    expect(result.current.filters.city).toBe('Istanbul');
    expect(result.current.filters.category).toBe('Historical');
  });

  it('updates city and resets page to 1', () => {
    const { result } = renderHook(() => useFilters());
    act(() => {
      result.current.setPage(3);
    });
    expect(result.current.filters.page).toBe(3);
    act(() => {
      result.current.setCity('Istanbul');
    });
    expect(result.current.filters.city).toBe('Istanbul');
    expect(result.current.filters.page).toBe(1);
  });

  it('updates category and resets page to 1', () => {
    const { result } = renderHook(() => useFilters());
    act(() => {
      result.current.setCategory('Historical');
    });
    expect(result.current.filters.category).toBe('Historical');
    expect(result.current.filters.page).toBe(1);
  });

  it('updates search and resets page to 1', () => {
    const { result } = renderHook(() => useFilters());
    act(() => {
      result.current.setSearch('Hagia');
    });
    expect(result.current.filters.search).toBe('Hagia');
    expect(result.current.filters.page).toBe(1);
  });

  it('updates sort and resets page to 1', () => {
    const { result } = renderHook(() => useFilters());
    act(() => {
      result.current.setSort('rating');
    });
    expect(result.current.filters.sort).toBe('rating');
    expect(result.current.filters.page).toBe(1);
  });

  it('updates page without resetting other filters', () => {
    const { result } = renderHook(() => useFilters());
    act(() => {
      result.current.setCity('Istanbul');
    });
    act(() => {
      result.current.setPage(2);
    });
    expect(result.current.filters.city).toBe('Istanbul');
    expect(result.current.filters.page).toBe(2);
  });

  it('resets all filters to default', () => {
    const { result } = renderHook(() => useFilters());
    act(() => {
      result.current.setCity('Istanbul');
      result.current.setCategory('Historical');
      result.current.setSearch('Hagia');
      result.current.setSort('rating');
      result.current.setPage(3);
    });
    act(() => {
      result.current.resetFilters();
    });
    expect(result.current.filters).toEqual({
      city: '',
      category: '',
      search: '',
      sort: '',
      page: 1,
    });
  });
});