'use client';

import { ref, get, onValue, DatabaseReference } from 'firebase/database';
import { rtdb } from '@/config/config';
import { Bike } from '@/lib/types';

// In-memory cache to avoid refetching identical bikes
const bikeCache = new Map<string, Bike>();

/**
 * Get reference to a single bike
 */
export function getBikeRef(id: string): DatabaseReference {
  return ref(rtdb, `bikes/${id}`);
}

/**
 * Get reference to all bikes
 */
export function getBikesRef(): DatabaseReference {
  return ref(rtdb, 'bikes');
}

/**
 * Get reference to an index
 * @param kind - byArea | byType | byPriceBucket
 * @param key - The specific key (e.g., 'kuta', 'scooter', 'EUR_0_15')
 */
export function getIndexRef(kind: string, key: string): DatabaseReference {
  return ref(rtdb, `catalog/${kind}/${key}`);
}

/**
 * Fetch multiple bikes by their IDs in parallel
 * Uses cache to avoid redundant fetches
 */
export async function fetchManyByIds(ids: string[]): Promise<Bike[]> {
  if (!rtdb) {
    console.warn('[RTDB] Database not initialized');
    return [];
  }

  const bikes: Bike[] = [];
  const fetchPromises: Promise<void>[] = [];

  for (const id of ids) {
    // Check cache first
    if (bikeCache.has(id)) {
      bikes.push(bikeCache.get(id)!);
      continue;
    }

    // Fetch from RTDB
    const promise = get(getBikeRef(id))
      .then((snapshot) => {
        if (snapshot.exists()) {
          const bike = snapshot.val() as Bike;
          bikeCache.set(id, bike);
          bikes.push(bike);
        }
      })
      .catch((error) => {
        console.error(`[RTDB] Error fetching bike ${id}:`, error);
      });

    fetchPromises.push(promise);
  }

  await Promise.all(fetchPromises);
  return bikes;
}

/**
 * Clear the bike cache (useful for testing or forced refresh)
 */
export function clearBikeCache(): void {
  bikeCache.clear();
}

/**
 * Subscribe to a bike with real-time updates
 */
export function subscribeToBike(
  id: string,
  callback: (bike: Bike | null) => void
): () => void {
  const bikeRef = getBikeRef(id);
  
  const unsubscribe = onValue(
    bikeRef,
    (snapshot) => {
      if (snapshot.exists()) {
        const bike = snapshot.val() as Bike;
        bikeCache.set(id, bike);
        callback(bike);
      } else {
        callback(null);
      }
    },
    (error) => {
      console.error(`[RTDB] Error subscribing to bike ${id}:`, error);
      callback(null);
    }
  );

  return unsubscribe;
}

/**
 * Subscribe to an index with real-time updates
 */
export function subscribeToIndex(
  kind: string,
  key: string,
  callback: (ids: string[]) => void
): () => void {
  const indexRef = getIndexRef(kind, key);
  
  const unsubscribe = onValue(
    indexRef,
    (snapshot) => {
      if (snapshot.exists()) {
        const data = snapshot.val();
        const ids = Object.keys(data);
        callback(ids);
      } else {
        callback([]);
      }
    },
    (error) => {
      console.error(`[RTDB] Error subscribing to index ${kind}/${key}:`, error);
      callback([]);
    }
  );

  return unsubscribe;
}
