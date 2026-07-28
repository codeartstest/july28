interface RatingStarsProps {
  rating: number;
  maxStars?: number;
  size?: 'sm' | 'md' | 'lg';
  showValue?: boolean;
}

const sizeClasses = {
  sm: 'text-sm',
  md: 'text-base',
  lg: 'text-xl',
};

export default function RatingStars({ rating, maxStars = 5, size = 'md', showValue = true }: RatingStarsProps) {
  const clampedRating = Math.min(Math.max(rating, 0), maxStars);
  const fullStars = Math.floor(clampedRating);
  const hasHalfStar = clampedRating - fullStars >= 0.25 && clampedRating - fullStars < 0.75;
  const displayStars = hasHalfStar ? fullStars + 0.5 : fullStars;
  const emptyStars = maxStars - fullStars - (hasHalfStar ? 1 : 0);

  return (
    <div className="flex items-center gap-1" aria-label={`Rating: ${rating} out of ${maxStars}`}>
      <span className={`inline-flex ${sizeClasses[size]}`}>
        {Array.from({ length: fullStars }, (_, i) => (
          <span key={`full-${i}`} className="text-amber-400" aria-hidden="true">★</span>
        ))}
        {hasHalfStar && (
          <span className="text-amber-400" aria-hidden="true">★</span>
        )}
        {Array.from({ length: emptyStars }, (_, i) => (
          <span key={`empty-${i}`} className="text-gray-300" aria-hidden="true">★</span>
        ))}
      </span>
      {showValue && (
        <span className={`text-gray-600 font-medium ${sizeClasses[size]}`}>
          {displayStars.toFixed(1)}
        </span>
      )}
    </div>
  );
}