'use client';

import { collection, query, where, getDocs, doc, getDoc, QueryConstraint } from 'firebase/firestore';
import { getFirebaseFirestore, isFirebaseEnabled } from './client';
import { Bike } from '@/lib/types';
import bikesData from '@/data/bikes.json';

/**
 * Fetch all bikes from Firestore or fallback to mock data
 */
export async function fetchBikes(): Promise<Bike[]> {
  if (!isFirebaseEnabled()) {
    console.log('📦 Using mock bike data');
    return bikesData as Bike[];
  }

  try {
    const db = getFirebaseFirestore();
    const bikesRef = collection(db, 'bikes');
    const snapshot = await getDocs(bikesRef);
    
    const bikes = snapshot.docs.map(doc => ({
      ...doc.data(),
      id: doc.id,
    })) as Bike[];

    console.log(`🔥 Fetched ${bikes.length} bikes from Firestore`);
    return bikes;
  } catch (error) {
    console.error('Error fetching bikes from Firestore:', error);
    console.log('📦 Falling back to mock data');
    return bikesData as Bike[];
  }
}

/**
 * Fetch a single bike by ID from Firestore or fallback to mock data
 */
export async function fetchBikeById(id: string): Promise<Bike | null> {
  if (!isFirebaseEnabled()) {
    const bike = (bikesData as Bike[]).find(b => b.id === id);
    return bike || null;
  }

  try {
    const db = getFirebaseFirestore();
    
    // Try fetching by document ID first
    const bikeDoc = doc(db, 'bikes', id);
    const snapshot = await getDoc(bikeDoc);
    
    if (snapshot.exists()) {
      return { ...snapshot.data(), id: snapshot.id } as Bike;
    }

    // Fallback: query by 'id' field
    const bikesRef = collection(db, 'bikes');
    const q = query(bikesRef, where('id', '==', id));
    const querySnapshot = await getDocs(q);
    
    if (!querySnapshot.empty) {
      const doc = querySnapshot.docs[0];
      return { ...doc.data(), id: doc.id } as Bike;
    }

    return null;
  } catch (error) {
    console.error('Error fetching bike from Firestore:', error);
    const bike = (bikesData as Bike[]).find(b => b.id === id);
    return bike || null;
  }
}

/**
 * Filter bikes client-side (simple approach for Phase-2)
 */
export function filterBikes(
  bikes: Bike[],
  filters: {
    types?: string[];
    minPrice?: number;
    maxPrice?: number;
    area?: string;
    minRating?: number;
  }
): Bike[] {
  return bikes.filter(bike => {
    // Type filter
    if (filters.types && filters.types.length > 0) {
      if (!filters.types.includes(bike.type)) return false;
    }

    // Price filter
    if (filters.minPrice !== undefined && bike.dailyPriceEUR < filters.minPrice) {
      return false;
    }
    if (filters.maxPrice !== undefined && bike.dailyPriceEUR > filters.maxPrice) {
      return false;
    }

    // Area filter
    if (filters.area && filters.area !== 'all' && bike.location.area !== filters.area) {
      return false;
    }

    // Rating filter
    if (filters.minRating !== undefined && filters.minRating > 0) {
      if (!bike.rating || bike.rating < filters.minRating) {
        return false;
      }
    }

    return true;
  });
}

/**
 * Sort bikes
 */
export function sortBikes(bikes: Bike[], sortBy: string): Bike[] {
  const sorted = [...bikes];

  switch (sortBy) {
    case 'priceAsc':
      return sorted.sort((a, b) => a.dailyPriceEUR - b.dailyPriceEUR);
    case 'priceDesc':
      return sorted.sort((a, b) => b.dailyPriceEUR - a.dailyPriceEUR);
    case 'ratingDesc':
      return sorted.sort((a, b) => (b.rating || 0) - (a.rating || 0));
    case 'relevance':
    default:
      return sorted;
  }
}
