'use client';

import { useState, useEffect, useMemo } from 'react';
import { collection, query, where, orderBy, onSnapshot } from 'firebase/firestore';
import { db } from '@/config/config';
import { useAuth } from '@/lib/firebase/AuthProvider';
import { BookingData } from '@/lib/firestore/bookings';

export function useUserBookings() {
  const { user } = useAuth();
  const [bookingsMap, setBookingsMap] = useState<Map<string, BookingData>>(new Map());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!user) {
      setBookingsMap(new Map());
      setLoading(false);
      setError(null);
      return;
    }

    if (!db) {
      console.warn('[useUserBookings] Firestore not initialized');
      setError('Database not initialized');
      setLoading(false);
      return;
    }

    console.log('[useUserBookings] Setting up Firestore listener for user:', user.uid);
    setLoading(true);
    setError(null);

    try {
      // Query bookings collection where userId matches
      const bookingsRef = collection(db, 'bookings');
      const q = query(
        bookingsRef,
        where('userId', '==', user.uid),
        orderBy('createdAt', 'desc')
      );

      // Set up real-time listener
      const unsubscribe = onSnapshot(
        q,
        (querySnapshot) => {
          console.log('[useUserBookings] Received', querySnapshot.size, 'bookings');
          
          const newBookingsMap = new Map<string, BookingData>();
          
          querySnapshot.forEach((doc) => {
            const data = doc.data();
            // Map Firestore fields to BookingData interface
            const bookingData: BookingData = {
              bookingId: data.bookingId || doc.id,
              userId: data.userId,
              bikeId: data.bikeId,
              providerId: data.providerId,
              area: data.area || '',
              currency: data.currency || 'EUR',
              pickUpDate: data.pickUpDate, // Capital U to match Firestore
              returnDate: data.returnDate,
              days: data.days || 1,
              pricePerDay: data.pricePerDay || 0,
              total: data.total || 0,
              status: data.status || 'PENDING', // Keep original case
              createdAt: typeof data.createdAt === 'number' ? data.createdAt : data.createdAt?.toMillis?.() || Date.now(),
              createdBy: data.createdBy || 'user',
              deliveryFee: data.deliveryFee,
              pickupFee: data.pickupFee,
              selectedPickupLocation: data.selectedPickupLocation,
              selectedDropoffLocation: data.selectedDropoffLocation,
              reviewed: data.reviewed || false, // ✅ Added
              reviewId: data.reviewId, // ✅ Added
            } as any;
            newBookingsMap.set(doc.id, bookingData);
          });

          console.log('[useUserBookings] Loaded bookings:', newBookingsMap.size);
          setBookingsMap(newBookingsMap);
          setLoading(false);
          setError(null);
        },
        (err) => {
          console.error('[useUserBookings] Firestore error:', err);
          setError(err.message || 'Failed to load bookings');
          setLoading(false);
        }
      );

      return () => {
        console.log('[useUserBookings] Cleaning up Firestore listener');
        unsubscribe();
      };
    } catch (err: any) {
      console.error('[useUserBookings] Setup error:', err);
      setError(err.message || 'Failed to initialize');
      setLoading(false);
    }
  }, [user]);

  // Memoize sorted bookings array
  const bookings = useMemo(() => {
    return Array.from(bookingsMap.values())
      .sort((a, b) => b.createdAt - a.createdAt);
  }, [bookingsMap]);

  return {
    bookings,
    loading,
    error,
  };
}
