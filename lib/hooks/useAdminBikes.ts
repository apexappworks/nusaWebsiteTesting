'use client';

import { useState, useEffect } from 'react';
import { collection, getDocs, query, orderBy } from 'firebase/firestore';
import { db } from '@/config/config';

export interface AdminBikeData {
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

export function useAdminBikes() {
  const [bikes, setBikes] = useState<AdminBikeData[]>([]);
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
      console.log('[useAdminBikes] Fetching ALL bikes for admin...');
      
      // Admin should see ALL bikes regardless of status
      let q = query(collection(db, 'bikes'), orderBy('createdAt', 'desc'));
      let snapshot = await getDocs(q);
      
      console.log('[useAdminBikes] Found', snapshot.docs.length, 'total bikes');
      
      const bikesData = snapshot.docs.map(doc => {
        const data = doc.data();
        // Properly serialize ALL Firestore timestamps to prevent Next.js warnings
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
          // Serialize ALL timestamp fields to avoid Next.js client component warnings
          createdAt: data.createdAt?.toMillis?.() || data.createdAt || null,
          updatedAt: data.updatedAt?.toMillis?.() || data.updatedAt || null,
          rejectedAt: data.rejectedAt?.toMillis?.() || null,
          approvedAt: data.approvedAt?.toMillis?.() || null,
          disabledAt: data.disabledAt?.toMillis?.() || null,
        } as AdminBikeData;
      });
      
      setBikes(bikesData);
      setError(null);
    } catch (err: any) {
      console.error('[useAdminBikes] Error fetching bikes:', err);
      setError('Failed to fetch bikes');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBikes();
  }, []);

  return { 
    bikes, 
    loading, 
    error, 
    refetch: fetchBikes 
  };
}
