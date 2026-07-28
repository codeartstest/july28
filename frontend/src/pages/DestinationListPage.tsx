import { useDestinations } from '../hooks/useDestinations';
import { useFilters } from '../hooks/useFilters';
import SearchBar from '../components/destinations/SearchBar';
import FilterPanel from '../components/destinations/FilterPanel';
import DestinationGrid from '../components/destinations/DestinationGrid';
import Pagination from '../components/common/Pagination';
import LoadingSpinner from '../components/common/LoadingSpinner';
import EmptyState from '../components/common/EmptyState';
import ErrorBoundary from '../components/common/ErrorBoundary';

export default function DestinationListPage() {
  const { filters, searchInput, setCity, setCategory, setSearch, setSort, setPage } = useFilters();
  const { destinations, total, page, limit, loading, error } = useDestinations(filters);

  const totalPages = Math.ceil(total / limit);

  return (
    <ErrorBoundary>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Page Header */}
        <div className="mb-8">
          <h1 className="font-display text-3xl font-bold text-gray-900 mb-2">
            Discover Turkey
          </h1>
          <p className="text-gray-500">
            Explore the most beautiful destinations across Turkey
          </p>
        </div>

        {/* Search */}
        <div className="mb-6">
          <SearchBar value={searchInput} onChange={setSearch} />
        </div>

        {/* Filters */}
        <div className="mb-8">
          <FilterPanel
            city={filters.city}
            category={filters.category}
            sort={filters.sort}
            onCityChange={setCity}
            onCategoryChange={setCategory}
            onSortChange={setSort}
          />
        </div>

        {/* Content */}
        {loading && <LoadingSpinner text="Loading destinations..." />}

        {error && (
          <div className="text-center py-12">
            <p className="text-red-600 mb-2">⚠️ {error}</p>
            <p className="text-gray-500 text-sm">Please try again later.</p>
          </div>
        )}

        {!loading && !error && destinations.length === 0 && <EmptyState />}

        {!loading && !error && destinations.length > 0 && (
          <>
            <p className="text-sm text-gray-500 mb-4">
              Showing {destinations.length} of {total} destinations
            </p>
            <DestinationGrid destinations={destinations} />
            <Pagination
              currentPage={page}
              totalPages={totalPages}
              onPageChange={setPage}
            />
          </>
        )}
      </div>
    </ErrorBoundary>
  );
}