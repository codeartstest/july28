import { Link } from 'react-router-dom';
import RatingStars from '../common/RatingStars';
import type { DestinationSummary } from '../../types/destination';

interface DestinationCardProps {
  destination: DestinationSummary;
}

export default function DestinationCard({ destination }: DestinationCardProps) {
  const primaryImage = destination.images[0] || '';

  return (
    <Link
      to={`/destinations/${destination.id}`}
      className="group block bg-white rounded-xl shadow-sm hover:shadow-lg transition-all duration-300 overflow-hidden no-underline"
    >
      <div className="relative aspect-[4/3] overflow-hidden">
        <img
          src={primaryImage}
          alt={destination.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
        />
        <div className="absolute top-3 right-3">
          <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-white/90 text-gray-700 backdrop-blur-sm">
            {destination.category}
          </span>
        </div>
      </div>
      <div className="p-4">
        <h3 className="font-display text-lg font-semibold text-gray-900 mb-1 group-hover:text-turkey-red transition-colors">
          {destination.name}
        </h3>
        <p className="text-sm text-gray-500 mb-2 flex items-center gap-1">
          <span>📍</span> {destination.city}
        </p>
        <RatingStars rating={destination.rating} size="sm" />
        <p className="text-sm text-gray-600 mt-2 line-clamp-2">
          {destination.short_description}
        </p>
      </div>
    </Link>
  );
}