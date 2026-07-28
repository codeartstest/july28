import { useParams, Link } from 'react-router-dom';
import { useDestinationDetail } from '../hooks/useDestinationDetail';
import ImageGallery from '../components/destinations/ImageGallery';
import RatingStars from '../components/common/RatingStars';
import LoadingSpinner from '../components/common/LoadingSpinner';
import ErrorBoundary from '../components/common/ErrorBoundary';

export default function DestinationDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { destination, loading, error } = useDestinationDetail(id || '');

  if (loading) {
    return <LoadingSpinner text="Loading destination details..." />;
  }

  if (error) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center">
        <span className="text-5xl mb-4 block">😕</span>
        <h2 className="text-xl font-semibold text-gray-800 mb-2">
          Destination not found
        </h2>
        <p className="text-gray-500 mb-6">{error}</p>
        <Link
          to="/destinations"
          className="inline-flex items-center gap-2 px-4 py-2 bg-turkey-red text-white rounded-lg hover:bg-red-700 transition-colors no-underline"
        >
          ← Back to Destinations
        </Link>
      </div>
    );
  }

  if (!destination) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center">
        <span className="text-5xl mb-4 block">🏖️</span>
        <h2 className="text-xl font-semibold text-gray-800 mb-2">
          Destination not found
        </h2>
        <p className="text-gray-500 mb-6">
          The destination you are looking for does not exist.
        </p>
        <Link
          to="/destinations"
          className="inline-flex items-center gap-2 px-4 py-2 bg-turkey-red text-white rounded-lg hover:bg-red-700 transition-colors no-underline"
        >
          ← Back to Destinations
        </Link>
      </div>
    );
  }

  return (
    <ErrorBoundary>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Back Button */}
        <Link
          to="/destinations"
          className="inline-flex items-center gap-2 text-sm text-gray-600 hover:text-turkey-red transition-colors mb-6 no-underline"
        >
          ← Back to Destinations
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Image Gallery */}
          <ImageGallery images={destination.images} alt={destination.name} />

          {/* Destination Info */}
          <div>
            <div className="flex items-center gap-3 mb-2">
              <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-turkey-sand text-turkey-dark">
                {destination.category}
              </span>
              <span className="text-sm text-gray-500">📍 {destination.city}</span>
            </div>

            <h1 className="font-display text-3xl font-bold text-gray-900 mb-3">
              {destination.name}
            </h1>

            <RatingStars rating={destination.rating} size="lg" />

            <div className="mt-6">
              <h2 className="text-lg font-semibold text-gray-800 mb-3">About</h2>
              <p className="text-gray-600 leading-relaxed whitespace-pre-line">
                {destination.description}
              </p>
            </div>

            {/* Location */}
            {destination.latitude && destination.longitude && (
              <div className="mt-6 p-4 bg-gray-50 rounded-lg">
                <h3 className="text-sm font-semibold text-gray-700 mb-2">Location</h3>
                <p className="text-sm text-gray-500">
                  Latitude: {destination.latitude.toFixed(4)}, Longitude: {destination.longitude.toFixed(4)}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </ErrorBoundary>
  );
}