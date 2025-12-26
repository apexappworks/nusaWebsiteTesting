'use client';

import { Link } from '@/lib/i18n/routing';
import { Bike } from '@/lib/types';
import { formatCurrency, eurToIdr } from '@/lib/currency';
import { MapPin, Bike as BikeIcon } from 'lucide-react';
import RatingStars from './RatingStars';
import { useCurrency } from '@/lib/CurrencyProvider';
import { useTranslations } from 'next-intl';

interface BikeCardProps {
  bike: Bike;
}

export default function BikeCard({ bike }: BikeCardProps) {
  const { currency } = useCurrency();
  const t = useTranslations('bike');

  // Handle both nested (Bike) and flat (BikeData) structures
  const dailyPrice = (bike as any).dailyPriceEUR || (bike as any).pricePerDay || 0;
  const price = currency === 'EUR' ? dailyPrice : eurToIdr(dailyPrice);
  
  // Get area from nested or flat structure
  const area = (bike as any).location?.area || (bike as any).area || (bike as any).location?.address || 'Unknown';
  
  // Get specs from nested or flat structure
  const engineCC = (bike as any).specs?.engineCC || (bike as any).engineCC;
  const transmission = (bike as any).specs?.transmission || (bike as any).transmission;
  const helmetIncluded = (bike as any).specs?.helmetIncluded ?? (bike as any).helmetIncluded;
  const power = (bike as any).specs?.power || (bike as any).power;
  const features = (bike as any).features || [];
  const model = (bike as any).model || (bike as any).specs?.model;

  return (
    <Link href={`/bike/${bike.id}`} className="block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ocean focus-visible:ring-offset-2 focus-visible:ring-offset-bg rounded-xl">
      <div className="bg-card border border-border rounded-xl shadow-md hover:shadow-xl transition-all hover:-translate-y-1 duration-300 overflow-hidden group cursor-pointer h-full">
        <div className="relative h-40 sm:h-48 bg-gradient-to-br from-ocean to-turquoise overflow-hidden">
          {bike.images && bike.images[0] ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={bike.images[0]}
              alt={bike.title}
              className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            />
          ) : (
            <div className="absolute inset-0 flex flex-col items-center justify-center text-white bg-gradient-to-br from-ocean/80 to-turquoise/80">
              <BikeIcon className="w-16 h-16 sm:w-24 sm:h-24 opacity-40 mb-2" strokeWidth={1.5} />
              <span className="text-xs sm:text-sm opacity-60 font-medium">No Image</span>
            </div>
          )}
          <div className="absolute top-2 right-2 sm:top-3 sm:right-3 bg-card px-2 py-1 sm:px-3 rounded-full text-xs sm:text-sm font-semibold text-text shadow-lg border border-border">
            {formatCurrency(price, currency)}
            <span className="text-xs text-muted"> /{t('perDay')}</span>
          </div>
        </div>

        <div className="p-3 sm:p-4">
          <h3 className="font-bold text-lg text-text mb-1 group-hover:text-ocean transition-colors">
            {bike.title}
          </h3>
          {model && (
            <p className="text-sm text-muted mb-2">Model: {model}</p>
          )}

          <div className="flex items-center text-sm text-muted mb-3">
            <MapPin size={16} className="mr-1" />
            <span>{area}</span>
          </div>

          {(bike.rating ?? 0) > 0 && (
            <div className="flex items-center gap-2 mb-3">
              <RatingStars rating={bike.rating!} />
              <span className="text-sm text-muted whitespace-nowrap">
                ({bike.reviewsCount || 0} {t('reviews')})
              </span>
            </div>
          )}

          <div className="flex flex-wrap gap-2 mb-2">
            {engineCC && (
              <span className="text-xs bg-surface text-text px-2 py-1 rounded border border-border">
                {engineCC}cc
              </span>
            )}
            {power && (
              <span className="text-xs bg-surface text-text px-2 py-1 rounded border border-border">
                {power}HP
              </span>
            )}
            {transmission && (
              <span className="text-xs bg-surface text-text px-2 py-1 rounded capitalize border border-border">
                {transmission}
              </span>
            )}
            {helmetIncluded && (
              <span className="text-xs bg-island text-white px-2 py-1 rounded">
                Helmet ✓
              </span>
            )}
          </div>

          {/* Key Features Preview */}
          {features.length > 0 && (
            <div className="flex flex-wrap gap-1 mb-2">
              {features.slice(0, 3).map((feature: string, index: number) => (
                <span key={index} className="text-xs bg-ocean/10 text-ocean px-2 py-1 rounded">
                  {feature}
                </span>
              ))}
              {features.length > 3 && (
                <span className="text-xs text-muted">+{features.length - 3} more</span>
              )}
            </div>
          )}

          {/* Cancellation Policy Indicator */}
          <div className="text-xs text-green-600 flex items-center gap-1">
            <span className="w-2 h-2 bg-green-500 rounded-full"></span>
            Free cancellation 24h
          </div>
        </div>
      </div>
    </Link>
  );
}
