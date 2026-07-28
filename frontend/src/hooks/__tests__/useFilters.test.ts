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

  it('updates search input immediately', () => {
    const { result } = renderHook(() => useFilters());
    act(() => {
      result.current.setSearch('Hagia');
    });
    // searchInput updates immediately
    expect(result.current.searchInput).toBe('Hagia');
  });

  it('debounces search filter update', () => {
    jest.useFakeTimers();
    const { result } = renderHook(() => useFilters());

    act(() => {
      result.current.setSearch('Hagia');
    });

    // searchInput is immediate
    expect(result.current.searchInput).toBe('Hagia');
    // filters.search is NOT updated yet (debounced)
    expect(result.current.filters.search).toBe('');

    // Advance past debounce
    act(() => {
      jest.advanceTimersByTime(300);
    });

    // Now filters.search should be updated
    expect(result.current.filters.search).toBe('Hagia');
    expect(result.current.filters.page).toBe(1);

    jest.useRealTimers();
  });

  it('applies search clear immediately without debounce', () => {
    jest.useFakeTimers();
    const { result } = renderHook(() => useFilters());

    // Set a search value first
    act(() => {
      result.current.setSearch('Hagia');
    });
    act(() => {
      jest.advanceTimersByTime(300);
    });
    expect(result.current.filters.search).toBe('Hagia');

    // Clear should be immediate
    act(() => {
      result.current.setSearch('');
    });
    expect(result.current.searchInput).toBe('');
    expect(result.current.filters.search).toBe('');
    expect(result.current.filters.page).toBe(1);

    jest.useRealTimers();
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
    jest.useFakeTimers();
    const { result } = renderHook(() => useFilters());
    act(() => {
      result.current.setCity('Istanbul');
      result.current.setCategory('Historical');
      result.current.setSearch('Hagia');
      result.current.setSort('rating');
      result.current.setPage(3);
    });
    // Flush any pending debounce
    act(() => {
      jest.advanceTimersByTime(300);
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
    expect(result.current.searchInput).toBe('');
    jest.useRealTimers();
  });
});
