'use client';

import { useState, useEffect } from 'react';
import { collection, query, where, onSnapshot, QuerySnapshot, DocumentData } from 'firebase/firestore';
import { db } from '@/config/config';
import { useAuth } from '@/lib/firebase/AuthProvider';

export interface ProviderBike {
  id: string;
  title: string;
  description: string;
  type: 'scooter' | 'moped' | 'sport' | 'touring' | 'standard';
  dailyPriceEUR: number;
  area: string;
  address: string;
  engineCC: number;
  transmission: 'automatic' | 'manual';
  helmetIncluded: boolean;
  depositEUR: number;
  features: string[];
  images?: string[];
  active: boolean;
  rejected?: boolean;
  rating: number;
  reviewsCount: number;
  providerId: string;
  createdAt: any;
  updatedAt: any;
}

export function useProviderBikes() {
  const { user } = useAuth();
  const [bikes, setBikes] = useState<ProviderBike[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!db || !user) {
      setLoading(false);
      return;
    }

    // Get provider ID from user claims or profile
    // For now, assuming user.uid is the providerId
    const providerId = user.uid;

    try {
      const q = query(
        collection(db, 'bikes'),
        where('providerId', '==', providerId)
      );

      const unsubscribe = onSnapshot(
        q,
        (snapshot: QuerySnapshot<DocumentData>) => {
          const bikesData = snapshot.docs.map(doc => {
            const data = doc.data();
            // Serialize Firestore timestamps to plain numbers to avoid Next.js warnings
            return {
              id: doc.id,
              title: data.title,
              description: data.description,
              type: data.type,
              dailyPriceEUR: data.dailyPriceEUR,
              area: data.area,
              address: data.address,
              engineCC: data.engineCC,
              transmission: data.transmission,
              helmetIncluded: data.helmetIncluded,
              depositEUR: data.depositEUR,
              features: data.features || [],
              images: data.images || [],
              active: data.active,
              rejected: data.rejected,
              rating: data.rating || 0,
              reviewsCount: data.reviewsCount || 0,
              providerId: data.providerId,
              createdAt: data.createdAt?.toMillis?.() || data.createdAt || Date.now(),
              updatedAt: data.updatedAt?.toMillis?.() || data.updatedAt || Date.now(),
              // Additional timestamp fields that might exist
              rejectedAt: data.rejectedAt?.toMillis?.() || null,
              approvedAt: data.approvedAt?.toMillis?.() || null,
              disabledAt: data.disabledAt?.toMillis?.() || null,
            } as ProviderBike;
          });

          // Sort by createdAt desc
          bikesData.sort((a, b) => {
            const aTime = typeof a.createdAt === 'number' ? a.createdAt : 0;
            const bTime = typeof b.createdAt === 'number' ? b.createdAt : 0;
            return bTime - aTime;
          });

          setBikes(bikesData);
          setError(null);
          setLoading(false);
        },
        (err) => {
          console.error('[useProviderBikes] Error:', err);
          setError('Failed to fetch bikes');
          setLoading(false);
        }
      );

      return () => unsubscribe();
    } catch (err) {
      console.error('[useProviderBikes] Setup error:', err);
      setError('Failed to setup bikes listener');
      setLoading(false);
    }
  }, [user]);

  return { bikes, loading, error };
}
