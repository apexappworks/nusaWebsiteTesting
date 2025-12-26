'use client';

import { useState, useEffect, useMemo } from 'react';
import { collection, getDocs, query, where, orderBy } from 'firebase/firestore';
import { db } from '@/config/config';

export interface BikeData {
  id: string;
  title: string;
  description?: string;
  type?: string;
  dailyPriceEUR?: number;
  pricePerDay?: number;
  area?: string;
  location?: string;
  active?: boolean;
  approved?: boolean;
  rejected?: boolean;
  providerId?: string;
  images?: string[];
  imageUrl?: string;
  rating?: number;
  reviewsCount?: number;
  engineCC?: number;
  transmission?: string;
  helmetIncluded?: boolean;
  depositEUR?: number;
  features?: string[];
  surfRackAvailable?: boolean;
  phoneHolderAvailable?: boolean;
  freeDelivery?: boolean;
  paidDelivery?: boolean;
  deliveryFeeEUR?: number;
  pickupLocations?: string[];
  createdAt?: any;
  updatedAt?: any;
}

export function useBikes(searchQuery?: string) {
  const [bikes, setBikes] = useState<BikeData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchBikes = async () => {
    if (!db) {
      setError('Firestore not initialized');
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      console.log('[useBikes] Fetching bikes from Firestore...');
      
      // Try query with orderBy first (requires composite index)
      let q;
      let snapshot;
      
      try {
        q = query(
          collection(db, 'bikes'),
          where('active', '==', true),
          orderBy('createdAt', 'desc')
        );
        snapshot = await getDocs(q);
        console.log('[useBikes] Query with orderBy successful');
      } catch (indexError: any) {
        // If composite index doesn't exist, fallback to simple query
        console.warn('[useBikes] Composite index not found, using simple query');
        console.warn('[useBikes] To fix: Create composite index in Firebase Console');
        
        q = query(
          collection(db, 'bikes'),
          where('active', '==', true)
        );
        snapshot = await getDocs(q);
        
        // Sort in memory instead
        console.log('[useBikes] Sorting results in memory');
      }
      
      console.log('[useBikes] Found', snapshot.docs.length, 'active bikes');
      
      let bikesData = snapshot.docs.map(doc => {
        const data = doc.data();
        // Explicitly map all fields to avoid passing Firestore objects with toJSON methods
        return {
          id: doc.id,
          title: data.title,
          description: data.description,
          type: data.type,
          dailyPriceEUR: data.dailyPriceEUR || 0,
          pricePerDay: data.pricePerDay,
          area: data.area,
          location: data.location,
          active: data.active,
          approved: data.approved,
          rejected: data.rejected,
          providerId: data.providerId,
          images: data.images,
          imageUrl: data.imageUrl,
          rating: data.rating,
          reviewsCount: data.reviewsCount,
          engineCC: data.engineCC,
          transmission: data.transmission,
          helmetIncluded: data.helmetIncluded,
          depositEUR: data.depositEUR,
          features: data.features,
          surfRackAvailable: data.surfRackAvailable,
          phoneHolderAvailable: data.phoneHolderAvailable,
          freeDelivery: data.freeDelivery,
          paidDelivery: data.paidDelivery,
          deliveryFeeEUR: data.deliveryFeeEUR,
          pickupLocations: data.pickupLocations,
          // Serialize ALL timestamp fields to prevent Next.js client component warnings
          createdAt: data.createdAt?.toMillis?.() || data.createdAt || null,
          updatedAt: data.updatedAt?.toMillis?.() || data.updatedAt || null,
        } as BikeData;
      }).filter(bike => !bike.rejected); // Filter out rejected bikes for users
      
      // Sort in memory if we used the fallback query
      bikesData.sort((a, b) => {
        const aTime = typeof a.createdAt === 'number' ? a.createdAt : 0;
        const bTime = typeof b.createdAt === 'number' ? b.createdAt : 0;
        return bTime - aTime; // Descending order (newest first)
      });
      
      setBikes(bikesData);
      setError(null);
    } catch (err: any) {
      console.error('[useBikes] Error fetching bikes:', err);
      console.error('[useBikes] Error code:', err.code);
      console.error('[useBikes] Error details:', err.message);
      setError('Failed to fetch bikes');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBikes();
  }, []);

  // Filter bikes by search query (title or description)
  const filteredBikes = useMemo(() => {
    if (!searchQuery || searchQuery.trim() === '') {
      return bikes;
    }

    const query = searchQuery.toLowerCase().trim();
    console.log('[useBikes] Filtering bikes by query:', query);
    
    return bikes.filter(bike => {
      const titleMatch = bike.title?.toLowerCase().includes(query);
      const descMatch = bike.description?.toLowerCase().includes(query);
      const areaMatch = bike.area?.toLowerCase().includes(query);
      const typeMatch = bike.type?.toLowerCase().includes(query);
      
      return titleMatch || descMatch || areaMatch || typeMatch;
    });
  }, [bikes, searchQuery]);

  return { 
    bikes: filteredBikes, 
    allBikes: bikes,
    loading, 
    error, 
    refetch: fetchBikes 
  };
}
