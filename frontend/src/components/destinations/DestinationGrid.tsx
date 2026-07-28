import DestinationCard from './DestinationCard';
import type { DestinationSummary } from '../../types/destination';

interface DestinationGridProps {
  destinations: DestinationSummary[];
}

export default function DestinationGrid({ destinations }: DestinationGridProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
      {destinations.map((destination) => (
        <DestinationCard key={destination.id} destination={destination} />
      ))}
    </div>
  );
}