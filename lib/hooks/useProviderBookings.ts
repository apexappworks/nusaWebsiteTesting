'use client';

import { useState, useEffect, useMemo } from 'react';
import { collection, query, where, onSnapshot, Timestamp, doc, getDoc } from 'firebase/firestore';
import { db } from '@/config/config';
import { useAuth } from '@/lib/firebase/AuthProvider';
import { BookingData } from './useBookings';

export function useProviderBookings() {
  const { user } = useAuth();
  const [bookings, setBookings] = useState<BookingData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!db || !user) {
      setLoading(false);
      return;
    }

    const providerId = user.uid;

    try {
      console.log('[useProviderBookings] Setting up listener for provider:', providerId);
      
      // Query Firestore for bookings where providerId matches
      const bookingsRef = collection(db, 'bookings');
      const q = query(bookingsRef, where('providerId', '==', providerId));
      
      const unsubscribe = onSnapshot(
        q,
        async (snapshot) => {
          const bookingsData: BookingData[] = [];
          
          snapshot.forEach((docSnap) => {
            const data = docSnap.data();
            bookingsData.push({
              id: docSnap.id,
              bookingId: data.bookingId || docSnap.id,
              userId: data.userId,
              bikeId: data.bikeId,
              providerId: data.providerId,
              area: data.area || '',
              currency: data.currency || 'EUR',
              pickUpDate: data.pickUpDate, // Capital U to match Firestore
              returnDate: data.returnDate,
              pickupDate: data.pickUpDate, // Also add lowercase for compatibility
              days: data.days || 1,
              pricePerDay: data.pricePerDay || 0,
              total: data.total || 0,
              subtotalEUR: data.total || 0, // Map 'total' to 'subtotalEUR' for compatibility
              status: data.status?.toUpperCase() || 'PENDING',
              createdAt: data.createdAt instanceof Timestamp ? data.createdAt.toMillis() : data.createdAt,
              createdBy: data.createdBy || 'user',
              deliveryFee: data.deliveryFee,
              pickupFee: data.pickupFee,
              selectedPickupLocation: data.selectedPickupLocation,
              selectedDropoffLocation: data.selectedDropoffLocation,
              bikeTitle: data.bikeTitle, // Will be fetched below if not present
            } as BookingData);
          });

          // Fetch bike titles for bookings that don't have them
          const bikeTitlePromises = bookingsData.map(async (booking) => {
            if (!booking.bikeTitle && booking.bikeId) {
              try {
                const bikeDoc = await getDoc(doc(db, 'bikes', booking.bikeId));
                if (bikeDoc.exists()) {
                  const bikeData = bikeDoc.data();
                  booking.bikeTitle = bikeData.title || bikeData.name || 'Unknown Bike';
                }
              } catch (err) {
                console.error('[useProviderBookings] Error fetching bike title:', err);
                booking.bikeTitle = 'Unknown Bike';
              }
            }
          });

          await Promise.all(bikeTitlePromises);

          // Sort by createdAt desc
          bookingsData.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));

          console.log('[useProviderBookings] Found', bookingsData.length, 'bookings with bike titles');
          setBookings(bookingsData);
          setError(null);
          setLoading(false);
        },
        (err) => {
          console.error('[useProviderBookings] Error:', err);
          setError('Failed to fetch bookings');
          setLoading(false);
        }
      );

      return () => unsubscribe();
    } catch (err) {
      console.error('[useProviderBookings] Setup error:', err);
      setError('Failed to setup bookings listener');
      setLoading(false);
    }
  }, [user]);

  // Computed stats
  const stats = useMemo(() => {
    const pending = bookings.filter(b => b.status?.toUpperCase() === 'PENDING').length;
    const accepted = bookings.filter(b => b.status?.toUpperCase() === 'ACCEPTED').length;
    const completed = bookings.filter(b => b.status?.toUpperCase() === 'COMPLETED').length;
    const totalRevenue = bookings
      .filter(b => b.status?.toUpperCase() === 'COMPLETED')
      .reduce((sum, b) => sum + (b.subtotalEUR || 0), 0);

    // Provider share is 85% (platform takes 15%)
    const providerShare = totalRevenue * 0.85;

    return {
      pending,
      accepted,
      completed,
      totalBookings: bookings.length,
      totalRevenue,
      providerShare,
    };
  }, [bookings]);

  return { bookings, loading, error, stats };
}
