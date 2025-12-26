'use client';

import { useState, useEffect } from 'react';
import { ref, onValue, set } from 'firebase/database';
import { rtdb } from '@/config/config';
import { useAuth } from '@/lib/firebase/AuthProvider';

export interface DraftBooking {
  bikeId: string;
  pickUpDate: string; // ISO8601
  returnDate: string; // ISO8601
  createdAt: number;
  currency: string;
}

export function useDraftBooking() {
  const { user } = useAuth();
  const [draftBooking, setDraftBooking] = useState<DraftBooking | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      setDraftBooking(null);
      setLoading(false);
      return;
    }

    const draftRef = ref(rtdb, `users/${user.uid}/draftBooking`);

    const unsubscribe = onValue(
      draftRef,
      (snapshot) => {
        if (snapshot.exists()) {
          setDraftBooking(snapshot.val() as DraftBooking);
        } else {
          setDraftBooking(null);
        }
        setLoading(false);
      },
      (error) => {
        console.error('[useDraftBooking] Error:', error);
        setLoading(false);
      }
    );

    return () => {
      unsubscribe();
    };
  }, [user]);

  const createDraftBooking = async (booking: Omit<DraftBooking, 'createdAt'>) => {
    if (!user) {
      throw new Error('User must be authenticated to create a draft booking');
    }

    const draftRef = ref(rtdb, `users/${user.uid}/draftBooking`);
    const draftData: DraftBooking = {
      ...booking,
      createdAt: Date.now(),
    };

    await set(draftRef, draftData);
    return draftData;
  };

  const clearDraftBooking = async () => {
    if (!user) return;

    const draftRef = ref(rtdb, `users/${user.uid}/draftBooking`);
    await set(draftRef, null);
  };

  return {
    draftBooking,
    loading,
    createDraftBooking,
    clearDraftBooking,
  };
}
