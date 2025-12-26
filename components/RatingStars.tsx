import { Star } from 'lucide-react';

interface RatingStarsProps {
  rating: number;
  size?: number;
}

export default function RatingStars({ rating, size = 16 }: RatingStarsProps) {
  return (
    <div className="flex items-center">
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          size={size}
          className={
            star <= rating
              ? 'fill-accent text-accent'
              : 'fill-border text-border'
          }
        />
      ))}
      <span className="ml-1 text-sm font-semibold text-text">{rating.toFixed(1)}</span>
    </div>
  );
}
