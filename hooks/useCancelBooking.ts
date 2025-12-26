'use client';

import { useState } from 'react';
import { useAuth } from '@/lib/firebase/AuthProvider';
import { cancelBooking as cancelBookingFirestore } from '@/lib/firestore/bookings';

export function useCancelBooking() {
  const { user } = useAuth();
  const [cancelling, setCancelling] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const cancelBooking = async (bookingId: string): Promise<void> => {
    if (!user) {
      throw new Error('booking.cancel.signInRequired');
    }

    setCancelling(true);
    setError(null);

    try {
      await cancelBookingFirestore(bookingId, user.uid, 'user');
      setCancelling(false);
    } catch (err: any) {
      console.error('[useCancelBooking] Error:', err);
      const errorMessage = err.message || 'errors.generic';
      setError(errorMessage);
      setCancelling(false);
      throw new Error(errorMessage);
    }
  };

  return {
    cancelBooking,
    cancelling,
    error,
  };
}
