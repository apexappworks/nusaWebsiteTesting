'use client';

import { Heart } from 'lucide-react';
import { useFavorites } from '@/lib/favorites';
import { useTranslations } from 'next-intl';
import clsx from 'clsx';

interface FavoriteButtonProps {
  bikeId: string;
  variant?: 'default' | 'overlay';
  className?: string;
}

export default function FavoriteButton({ bikeId, variant = 'default', className }: FavoriteButtonProps) {
  const { isFav, toggle } = useFavorites();
  const t = useTranslations('favorites');
  const isFavorite = isFav(bikeId);

  const handleClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    toggle(bikeId);
  };

  if (variant === 'overlay') {
    return (
      <button
        onClick={handleClick}
        className={clsx(
          'absolute top-3 right-3 p-2 rounded-full bg-white/90 hover:bg-white shadow-md transition-all hover:scale-110 z-10',
          className
        )}
        aria-label={isFavorite ? t('removeFromFavorites') : t('addToFavorites')}
        aria-pressed={isFavorite}
      >
        <Heart
          size={20}
          className={clsx(
            'transition-colors',
            isFavorite ? 'fill-rose-500 text-rose-500' : 'text-gray-600'
          )}
        />
      </button>
    );
  }

  return (
    <button
      onClick={handleClick}
      className={clsx(
        'inline-flex items-center gap-2 px-4 py-2 rounded-lg border transition-all',
        isFavorite
          ? 'bg-rose-50 border-rose-200 text-rose-700 hover:bg-rose-100'
          : 'bg-white border-gray-300 text-gray-700 hover:bg-gray-50',
        className
      )}
      aria-label={isFavorite ? t('removeFromFavorites') : t('addToFavorites')}
      aria-pressed={isFavorite}
    >
      <Heart
        size={18}
        className={clsx(
          'transition-colors',
          isFavorite && 'fill-rose-500'
        )}
      />
      <span className="text-sm font-medium">
        {isFavorite ? t('removeFromFavorites') : t('addToFavorites')}
      </span>
    </button>
  );
}
