'use client';

import { useEffect, useState } from 'react';
import { Star, User } from 'lucide-react';
import { getBikeReviews, type ReviewData } from '@/app/actions/reviews';
import { useTranslations } from 'next-intl';

interface BikeReviewsProps {
  bikeId: string;
}

export default function BikeReviews({ bikeId }: BikeReviewsProps) {
  const t = useTranslations('reviews');
  const [reviews, setReviews] = useState<(ReviewData & { id: string })[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchReviews = async () => {
      setLoading(true);
      const result = await getBikeReviews(bikeId);
      if (result.success) {
        setReviews(result.reviews);
      }
      setLoading(false);
    };

    fetchReviews();
  }, [bikeId]);

  if (loading) {
    return (
      <div className="space-y-4 py-8">
        <div className="flex items-center gap-2">
          <div className="h-4 w-32 bg-surface animate-pulse rounded" />
        </div>
        <div className="space-y-3">
          {[1, 2].map((i) => (
            <div key={i} className="p-4 bg-surface border border-border rounded-lg animate-pulse">
              <div className="h-4 w-24 bg-border rounded mb-2" />
              <div className="h-3 w-full bg-border rounded mb-1" />
              <div className="h-3 w-3/4 bg-border rounded" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (reviews.length === 0) {
    return (
      <div className="py-12 text-center">
        <div className="w-16 h-16 mx-auto mb-4 bg-surface rounded-full flex items-center justify-center">
          <Star className="w-8 h-8 text-muted" />
        </div>
        <h3 className="text-lg font-semibold text-text mb-2">{t('noReviews')}</h3>
        <p className="text-muted">{t('beFirst')}</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-xl font-bold text-text">
          {t('title', {count: reviews.length})}
        </h3>
      </div>

      <div className="space-y-4">
        {reviews.map((review) => (
          <ReviewCard key={review.id} review={review} />
        ))}
      </div>
    </div>
  );
}

function ReviewCard({ review }: { review: ReviewData & { id: string } }) {
  return (
    <div className="p-5 bg-surface border border-border rounded-xl hover:shadow-md transition-shadow">
      {/* Header */}
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-3">
          {/* Avatar */}
          <div className="w-10 h-10 bg-gradient-nusa rounded-full flex items-center justify-center text-white font-semibold">
            {review.userName[0].toUpperCase()}
          </div>
          
          {/* Name & Date */}
          <div>
            <p className="font-semibold text-text">{review.userName}</p>
            <p className="text-xs text-muted">
              {new Date(review.createdAt).toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
              })}
            </p>
          </div>
        </div>

        {/* Rating Stars */}
        <div className="flex items-center gap-1">
          {[1, 2, 3, 4, 5].map((star) => (
            <Star
              key={star}
              size={16}
              className={
                star <= review.rating
                  ? 'fill-yellow-400 text-yellow-400'
                  : 'fill-gray-200 text-gray-200 dark:fill-gray-700 dark:text-gray-700'
              }
            />
          ))}
          <span className="ml-1 text-sm font-semibold text-text">
            {review.rating.toFixed(1)}
          </span>
        </div>
      </div>

      {/* Review Text */}
      <p className="text-text leading-relaxed">{review.review}</p>
    </div>
  );
}
