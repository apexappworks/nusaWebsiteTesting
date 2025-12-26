'use client';

import { useState, useEffect } from 'react';
import { collection, getDocs, query, where, orderBy } from 'firebase/firestore';
import { db } from '@/config/config';

export interface ProviderData {
  id: string;
  businessName: string;
  ownerUserId: string;
  phoneNumber: string;
  businessAddress: string;
  city: string;
  bio: string;
  active: boolean;
  verified: boolean;
  suspended?: boolean;
  rating?: number;
  reviewsCount?: number;
  totalBookings?: number;
  createdAt?: any;
}

export function useProviders() {
  const [providers, setProviders] = useState<ProviderData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchProviders = async () => {
    if (!db) {
      console.error('[useProviders] ❌ Firestore not initialized');
      setError('Firestore not initialized');
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      console.log('[useProviders] 🔍 Fetching providers from providers collection...');
      
      const q = query(collection(db, 'providers'), orderBy('createdAt', 'desc'));
      const snapshot = await getDocs(q);
      
      console.log('[useProviders] 📊 Raw query results:', snapshot.size, 'documents');
      
      const providersData = snapshot.docs.map(doc => {
        const data = doc.data();
        console.log('[useProviders] 📄 Provider doc:', doc.id, {
          businessName: data.businessName,
          ownerUserId: data.ownerUserId,
          verified: data.verified,
          active: data.active
        });
        return {
          id: doc.id,
          ...data
        } as ProviderData;
      });
      
      console.log('[useProviders] ✅ Successfully loaded', providersData.length, 'providers');
      setProviders(providersData);
      setError(null);
    } catch (err) {
      console.error('[useProviders] ❌ Error fetching providers:', err);
      setError('Failed to fetch providers');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProviders();
  }, []);

  return { providers, loading, error, refetch: fetchProviders };
}
