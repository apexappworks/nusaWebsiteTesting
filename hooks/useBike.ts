'use client';

import { useState, useEffect } from 'react';
import { doc, onSnapshot } from 'firebase/firestore';
import { db } from '@/config/config.js';
import { Bike } from '@/lib/types';

export function useBike(id: string | undefined) {
  const [bike, setBike] = useState<Bike | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    // Subscribe to bike document in Firestore
    const bikeRef = doc(db, 'bikes', id);
    const unsubscribe = onSnapshot(
      bikeRef,
      (docSnap) => {
        if (docSnap.exists()) {
          setBike({ id: docSnap.id, ...docSnap.data() } as Bike);
          setError(null);
        } else {
          setBike(null);
          setError('Bike not found');
        }
        setLoading(false);
      },
      (err) => {
        console.error('[useBike] Error fetching bike:', err);
        setError('Failed to load bike');
        setLoading(false);
      }
    );

    return () => {
      unsubscribe();
    };
  }, [id]);

  return { bike, loading, error };
}
