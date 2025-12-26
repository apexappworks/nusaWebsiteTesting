'use client';

import { useState, useEffect, useMemo } from 'react';
import { subscribeToIndex, fetchManyByIds } from '@/lib/rtdb';
import { Bike } from '@/lib/types';

export interface BikesListParams {
  area?: string;
  type?: string;
  priceBucket?: string;
  sort?: 'price' | 'rating' | 'relevance';
}

export function useBikesList(params: BikesListParams = {}) {
  const [bikes, setBikes] = useState<Bike[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const { area, type, priceBucket, sort = 'relevance' } = params;

  useEffect(() => {
    setLoading(true);
    setError(null);

    // Determine primary index to use
    let indexKind: string;
    let indexKey: string;

    if (area) {
      indexKind = 'byArea';
      indexKey = area.toLowerCase();
    } else if (type) {
      indexKind = 'byType';
      indexKey = type.toLowerCase();
    } else if (priceBucket) {
      indexKind = 'byPriceBucket';
      indexKey = priceBucket;
    } else {
      // Default: fetch all scooters as featured
      indexKind = 'byType';
      indexKey = 'scooter';
    }

    const unsubscribe = subscribeToIndex(indexKind, indexKey, async (ids) => {
      try {
        const fetchedBikes = await fetchManyByIds(ids);
        setBikes(fetchedBikes);
        setLoading(false);
      } catch (err: any) {
        console.error('[useBikesList] Error fetching bikes:', err);
        setError(err.message || 'Failed to load bikes');
        setLoading(false);
      }
    });

    return () => {
      unsubscribe();
    };
  }, [area, type, priceBucket]);

  // Client-side filtering and sorting
  const filteredAndSortedBikes = useMemo(() => {
    let result = [...bikes];

    // Apply secondary filters
    if (area && type) {
      result = result.filter((bike) => bike.type === type);
    }
    if (area && priceBucket) {
      const [min, max] = parsePriceBucket(priceBucket);
      result = result.filter(
        (bike) => bike.dailyPriceEUR >= min && bike.dailyPriceEUR < max
      );
    }
    if (type && priceBucket) {
      const [min, max] = parsePriceBucket(priceBucket);
      result = result.filter(
        (bike) => bike.dailyPriceEUR >= min && bike.dailyPriceEUR < max
      );
    }

    // Apply sorting
    switch (sort) {
      case 'price':
        result.sort((a, b) => a.dailyPriceEUR - b.dailyPriceEUR);
        break;
      case 'rating':
        result.sort((a, b) => (b.rating || 0) - (a.rating || 0));
        break;
      case 'relevance':
      default:
        // Keep original order (by createdAt from RTDB)
        break;
    }

    return result;
  }, [bikes, area, type, priceBucket, sort]);

  return {
    bikes: filteredAndSortedBikes,
    loading,
    error,
  };
}

/**
 * Parse price bucket string to min/max values
 * e.g., "EUR_0_15" => [0, 15]
 */
function parsePriceBucket(bucket: string): [number, number] {
  const parts = bucket.split('_');
  if (parts.length >= 3) {
    const min = parseInt(parts[1], 10);
    const max = parseInt(parts[2], 10);
    return [min, max];
  }
  return [0, 999];
}
