import { CITIES } from '../../constants/cities';
import { CATEGORIES } from '../../constants/categories';

interface FilterPanelProps {
  city: string;
  category: string;
  sort: string;
  onCityChange: (city: string) => void;
  onCategoryChange: (category: string) => void;
  onSortChange: (sort: string) => void;
}

const SORT_OPTIONS = [
  { value: '', label: 'Default' },
  { value: 'rating', label: 'Highest Rated' },
  { value: 'name', label: 'Name (A-Z)' },
];

export default function FilterPanel({
  city,
  category,
  sort,
  onCityChange,
  onCategoryChange,
  onSortChange,
}: FilterPanelProps) {
  return (
    <div className="flex flex-col sm:flex-row gap-3">
      <div className="flex-1">
        <label htmlFor="city-filter" className="block text-xs font-medium text-gray-500 mb-1">
          City
        </label>
        <select
          id="city-filter"
          value={city}
          onChange={(e) => onCityChange(e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-turkey-red/20 focus:border-turkey-red outline-none transition-all bg-white"
        >
          <option value="">All Cities</option>
          {CITIES.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
      </div>

      <div className="flex-1">
        <label htmlFor="category-filter" className="block text-xs font-medium text-gray-500 mb-1">
          Category
        </label>
        <select
          id="category-filter"
          value={category}
          onChange={(e) => onCategoryChange(e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-turkey-red/20 focus:border-turkey-red outline-none transition-all bg-white"
        >
          <option value="">All Categories</option>
          {CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>{cat}</option>
          ))}
        </select>
      </div>

      <div className="flex-1">
        <label htmlFor="sort-select" className="block text-xs font-medium text-gray-500 mb-1">
          Sort By
        </label>
        <select
          id="sort-select"
          value={sort}
          onChange={(e) => onSortChange(e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-turkey-red/20 focus:border-turkey-red outline-none transition-all bg-white"
        >
          {SORT_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>{opt.label}</option>
          ))}
        </select>
      </div>
    </div>
  );
}