'use server';

import { db } from '@/config/config.js';
import { collection, query, where, getDocs, orderBy, Timestamp, doc, getDoc } from 'firebase/firestore';

export interface EarningsSummary {
  totalEarningsEUR: number;
  thisMonthEUR: number;
  pendingPayoutEUR: number;
  completedBookings: number;
  totalBookings: number;
}

export interface EarningTransaction {
  id: string;
  bookingId: string;
  bikeTitle: string;
  bikeImage: string;
  userName: string;
  pickupDate: string;
  returnDate: string;
  days: number;
  subtotalEUR: number;
  platformFeeEUR: number;
  providerShareEUR: number;
  status: string;
  completedAt?: Date;
  createdAt: Date;
}

export async function getProviderEarnings(providerId: string) {
  try {
    if (!providerId) {
      return { success: false, error: 'Provider ID is required' };
    }

    // Fetch all bookings for this provider
    const bookingsRef = collection(db, 'bookings');
    const q = query(
      bookingsRef,
      where('providerId', '==', providerId),
      orderBy('createdAt', 'desc')
    );

    const snapshot = await getDocs(q);
    
    if (snapshot.empty) {
      return {
        success: true,
        summary: {
          totalEarningsEUR: 0,
          thisMonthEUR: 0,
          pendingPayoutEUR: 0,
          completedBookings: 0,
          totalBookings: 0,
        },
        transactions: [],
      };
    }

    let totalEarningsEUR = 0;
    let thisMonthEUR = 0;
    let pendingPayoutEUR = 0;
    let completedBookings = 0;
    const transactions: EarningTransaction[] = [];

    const now = new Date();
    const firstDayOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    // First pass: collect booking data
    const bookingsData: any[] = [];
    snapshot.forEach((docSnap) => {
      const data = docSnap.data();
      const booking: any = {
        id: docSnap.id,
        ...data,
      };

      // Calculate provider share (85% of total)
      const total = booking.total || 0;
      const subtotalEUR = total; // Total is already in EUR
      const platformFeeEUR = subtotalEUR * 0.15; // 15% platform fee
      const providerShareEUR = subtotalEUR * 0.85; // 85% provider share
      
      const status = booking.status?.toLowerCase() || 'pending';

      // Count completed bookings
      if (status === 'completed') {
        completedBookings++;
        totalEarningsEUR += providerShareEUR;

        // Check if completed this month
        const completedAt = booking.completedAt?.toDate?.() || booking.updatedAt?.toDate?.();
        if (completedAt && completedAt >= firstDayOfMonth) {
          thisMonthEUR += providerShareEUR;
        }
      }

      // Count pending/accepted bookings (pending payout)
      if (status === 'accepted' || status === 'pending' || status === 'confirmed') {
        pendingPayoutEUR += providerShareEUR;
      }

      bookingsData.push({
        id: docSnap.id,
        bikeId: booking.bikeId,
        bikeTitle: booking.bikeTitle,
        bikeImage: booking.bikeImage,
        userName: booking.userName,
        pickupDate: booking.pickUpDate || booking.pickupDate || '',
        returnDate: booking.returnDate || '',
        days: booking.days || 0,
        subtotalEUR,
        platformFeeEUR,
        providerShareEUR,
        status,
        completedAt: booking.completedAt?.toDate?.(),
        createdAt: booking.createdAt?.toDate?.() || new Date(),
      });
    });

    // Second pass: fetch bike titles for bookings that don't have them
    const bikeTitlePromises = bookingsData.map(async (booking) => {
      if (!booking.bikeTitle && booking.bikeId) {
        try {
          const bikeDoc = await getDoc(doc(db, 'bikes', booking.bikeId));
          if (bikeDoc.exists()) {
            const bikeData = bikeDoc.data();
            booking.bikeTitle = bikeData.title || bikeData.name || 'Unknown Bike';
            booking.bikeImage = booking.bikeImage || (bikeData.images && bikeData.images[0]) || '';
          } else {
            booking.bikeTitle = 'Unknown Bike';
          }
        } catch (err) {
          console.error('[getProviderEarnings] Error fetching bike title:', err);
          booking.bikeTitle = 'Unknown Bike';
        }
      } else if (!booking.bikeTitle) {
        booking.bikeTitle = 'Unknown Bike';
      }
    });

    await Promise.all(bikeTitlePromises);

    // Add to transactions list
    bookingsData.forEach((booking) => {
      transactions.push({
        id: booking.id,
        bookingId: booking.id,
        bikeTitle: booking.bikeTitle,
        bikeImage: booking.bikeImage || '',
        userName: booking.userName || 'Unknown User',
        pickupDate: booking.pickupDate,
        returnDate: booking.returnDate,
        days: booking.days,
        subtotalEUR: booking.subtotalEUR,
        platformFeeEUR: booking.platformFeeEUR,
        providerShareEUR: booking.providerShareEUR,
        status: booking.status,
        completedAt: booking.completedAt,
        createdAt: booking.createdAt,
      });
    });

    const summary: EarningsSummary = {
      totalEarningsEUR,
      thisMonthEUR,
      pendingPayoutEUR,
      completedBookings,
      totalBookings: snapshot.size,
    };

    return {
      success: true,
      summary,
      transactions,
    };
  } catch (error: any) {
    console.error('Error fetching provider earnings:', error);
    return {
      success: false,
      error: error.message || 'Failed to fetch earnings',
    };
  }
}

export async function getEarningDetails(bookingId: string) {
  try {
    if (!bookingId) {
      return { success: false, error: 'Booking ID is required' };
    }

    const bookingsRef = collection(db, 'bookings');
    const q = query(bookingsRef, where('__name__', '==', bookingId));
    const snapshot = await getDocs(q);

    if (snapshot.empty) {
      return { success: false, error: 'Booking not found' };
    }

    const doc = snapshot.docs[0];
    const data = doc.data();

    return {
      success: true,
      booking: {
        id: doc.id,
        ...data,
        createdAt: data.createdAt?.toDate?.(),
        updatedAt: data.updatedAt?.toDate?.(),
        completedAt: data.completedAt?.toDate?.(),
      },
    };
  } catch (error: any) {
    console.error('Error fetching earning details:', error);
    return {
      success: false,
      error: error.message || 'Failed to fetch earning details',
    };
  }
}
