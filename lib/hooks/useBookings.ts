'use client';

import { useState, useEffect } from 'react';
import { collection, getDocs, query, orderBy } from 'firebase/firestore';
import { db } from '@/config/config';

export interface BookingData {
  id: string;
  userId: string;
  bikeId: string;
  providerId: string;
  bikeTitle?: string;
  pickupDate: string;
  returnDate: string;
  days: number;
  status: 'pending' | 'accepted' | 'rejected' | 'canceled' | 'completed';
  subtotalEUR?: number;
  platformFeeEUR?: number;
  total?: number;
  currency?: string;
  createdAt?: any;
  refunded?: boolean;
}

export function useBookings() {
  const [bookings, setBookings] = useState<BookingData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchBookings = async () => {
    if (!db) {
      setError('Firestore not initialized');
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      const q = query(collection(db, 'bookings'), orderBy('createdAt', 'desc'));
      const snapshot = await getDocs(q);
      
      const bookingsData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      } as BookingData));
      
      setBookings(bookingsData);
      setError(null);
    } catch (err) {
      console.error('Error fetching bookings:', err);
      setError('Failed to fetch bookings');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  return { bookings, loading, error, refetch: fetchBookings };
}
