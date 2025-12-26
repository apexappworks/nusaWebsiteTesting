'use server';

/**
 * Server Actions for Booking Management
 * 
 * These actions run on the server and have privileged access to:
 * - Compute money fields (subtotal, fees, provider share)
 * - Set booking status
 * - Generate server timestamps
 * - Validate business rules
 * 
 * Security: All money calculations happen here, never on the client.
 */

import { getAdminFirestore, getAdminAuth, ensureServerContext } from '@/lib/firebase/admin';
import {
  CreateBookingInput,
  CreateBookingResult,
  CancelBookingInput,
  CancelBookingResult,
  ProviderDecisionInput,
  ProviderDecisionResult,
  Booking,
  FirestoreBike,
  PLATFORM_COMMISSION_PCT,
  MAX_BOOKING_DAYS,
  MIN_BOOKING_DAYS,
  BookingStatus,
} from '@/lib/types/booking';
import { FieldValue } from 'firebase-admin/firestore';

/**
 * Get current authenticated user from headers
 * In Next.js Server Actions, we need to verify the user's Firebase token
 */
async function getCurrentUser(): Promise<{ uid: string; email: string } | null> {
  try {
    ensureServerContext();
    
    // In a real implementation, you would:
    // 1. Get the Firebase ID token from cookies or headers
    // 2. Verify it with Admin SDK
    // 3. Return the decoded token
    
    // For now, we'll use a placeholder
    // TODO: Implement proper token verification from cookies
    
    // This is a simplified version - in production, extract token from request
    return null;
  } catch (error) {
    console.error('Error getting current user:', error);
    return null;
  }
}

/**
 * Calculate days between two dates
 */
function calculateDays(pickupDate: string, returnDate: string): number {
  const pickup = new Date(pickupDate);
  const returnD = new Date(returnDate);
  const diffTime = returnD.getTime() - pickup.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return diffDays;
}

/**
 * Round to 2 decimal places
 */
function round(value: number): number {
  return Math.round(value * 100) / 100;
}

/**
 * Create a new booking
 * 
 * Server-side validation and money calculation
 */
export async function createBooking(
  input: CreateBookingInput
): Promise<CreateBookingResult> {
  try {
    ensureServerContext();

    // 1. Verify authentication
    const user = await getCurrentUser();
    if (!user) {
      return {
        success: false,
        error: 'Authentication required',
        code: 'auth/unauthenticated',
      };
    }

    // 2. Validate input
    const { bikeId, pickupDate, returnDate, currency } = input;

    if (!bikeId || !pickupDate || !returnDate || !currency) {
      return {
        success: false,
        error: 'Missing required fields',
        code: 'validation/missing-fields',
      };
    }

    // 3. Validate dates
    const pickup = new Date(pickupDate);
    const returnD = new Date(returnDate);
    const now = new Date();

    if (pickup < now) {
      return {
        success: false,
        error: 'Pickup date must be in the future',
        code: 'validation/past-pickup-date',
      };
    }

    if (returnD <= pickup) {
      return {
        success: false,
        error: 'Return date must be after pickup date',
        code: 'validation/invalid-date-range',
      };
    }

    const days = calculateDays(pickupDate, returnDate);

    if (days < MIN_BOOKING_DAYS) {
      return {
        success: false,
        error: `Minimum booking is ${MIN_BOOKING_DAYS} day`,
        code: 'validation/min-days',
      };
    }

    if (days > MAX_BOOKING_DAYS) {
      return {
        success: false,
        error: `Maximum booking is ${MAX_BOOKING_DAYS} days`,
        code: 'validation/max-days',
      };
    }

    // 4. Fetch bike to get price and provider
    const db = getAdminFirestore();
    const bikeDoc = await db.collection('bikes').doc(bikeId).get();

    if (!bikeDoc.exists) {
      return {
        success: false,
        error: 'Bike not found',
        code: 'not-found/bike',
      };
    }

    const bike = bikeDoc.data() as FirestoreBike;

    if (!bike.active) {
      return {
        success: false,
        error: 'Bike is not available',
        code: 'validation/bike-inactive',
      };
    }

    // 5. Calculate money fields (SERVER-SIDE ONLY)
    const dailyPriceEUR = bike.dailyPriceEUR;
    const subtotalEUR = round(days * dailyPriceEUR);
    const platformFeeEUR = round(subtotalEUR * PLATFORM_COMMISSION_PCT);
    const providerShareEUR = round(subtotalEUR - platformFeeEUR);

    // Convert to display currency
    const eurToIdr = 17000; // TODO: Use real exchange rate
    const total = currency === 'EUR' ? subtotalEUR : round(subtotalEUR * eurToIdr);

    // 6. Create booking document
    const bookingRef = db.collection('bookings').doc();
    const bookingId = bookingRef.id;

    const booking: Partial<Booking> = {
      bikeId,
      userId: user.uid,
      providerId: bike.providerId,
      pickupDate,
      returnDate,
      days,
      dailyPriceEUR,
      subtotalEUR,
      platformFeeEUR,
      providerShareEUR,
      currency,
      total,
      status: 'pending' as BookingStatus,
      createdAt: FieldValue.serverTimestamp() as any,
      updatedAt: FieldValue.serverTimestamp() as any,
      audit: {
        createdBy: user.uid,
      },
      // Optional: Snapshot bike info for display
      bikeTitle: bike.title,
      bikeImage: bike.images[0],
    };

    await bookingRef.set(booking);

    console.log(`✅ Booking created: ${bookingId} for user ${user.uid}`);

    return {
      success: true,
      bookingId,
    };
  } catch (error: any) {
    console.error('Error creating booking:', error);
    return {
      success: false,
      error: 'Failed to create booking',
      code: 'internal/error',
    };
  }
}

/**
 * Cancel a booking (user action)
 * 
 * Users can cancel pending or accepted bookings
 */
export async function userCancelBooking(
  input: CancelBookingInput
): Promise<CancelBookingResult> {
  try {
    ensureServerContext();

    // 1. Verify authentication
    const user = await getCurrentUser();
    if (!user) {
      return {
        success: false,
        error: 'Authentication required',
        code: 'auth/unauthenticated',
      };
    }

    const { bookingId, reason } = input;

    if (!bookingId) {
      return {
        success: false,
        error: 'Booking ID required',
        code: 'validation/missing-booking-id',
      };
    }

    // 2. Fetch booking
    const db = getAdminFirestore();
    const bookingRef = db.collection('bookings').doc(bookingId);
    const bookingDoc = await bookingRef.get();

    if (!bookingDoc.exists) {
      return {
        success: false,
        error: 'Booking not found',
        code: 'not-found/booking',
      };
    }

    const booking = bookingDoc.data() as Booking;

    // 3. Verify ownership
    if (booking.userId !== user.uid) {
      return {
        success: false,
        error: 'Not authorized to cancel this booking',
        code: 'auth/forbidden',
      };
    }

    // 4. Verify status allows cancellation
    if (!['pending', 'accepted'].includes(booking.status)) {
      return {
        success: false,
        error: `Cannot cancel booking with status: ${booking.status}`,
        code: 'validation/invalid-status',
      };
    }

    // 5. Update booking
    await bookingRef.update({
      status: 'canceled',
      updatedAt: FieldValue.serverTimestamp(),
      audit: {
        ...booking.audit,
        updatedBy: user.uid,
        reason: reason || 'Canceled by user',
      },
    });

    console.log(`✅ Booking canceled: ${bookingId} by user ${user.uid}`);

    return {
      success: true,
    };
  } catch (error: any) {
    console.error('Error canceling booking:', error);
    return {
      success: false,
      error: 'Failed to cancel booking',
      code: 'internal/error',
    };
  }
}

/**
 * Provider decision on booking (accept/reject/complete)
 * 
 * Providers can:
 * - Accept or reject pending bookings
 * - Complete accepted bookings
 */
export async function providerDecision(
  input: ProviderDecisionInput
): Promise<ProviderDecisionResult> {
  try {
    ensureServerContext();

    // 1. Verify authentication
    const user = await getCurrentUser();
    if (!user) {
      return {
        success: false,
        error: 'Authentication required',
        code: 'auth/unauthenticated',
      };
    }

    const { bookingId, action, reason } = input;

    if (!bookingId || !action) {
      return {
        success: false,
        error: 'Booking ID and action required',
        code: 'validation/missing-fields',
      };
    }

    // 2. Fetch booking
    const db = getAdminFirestore();
    const bookingRef = db.collection('bookings').doc(bookingId);
    const bookingDoc = await bookingRef.get();

    if (!bookingDoc.exists) {
      return {
        success: false,
        error: 'Booking not found',
        code: 'not-found/booking',
      };
    }

    const booking = bookingDoc.data() as Booking;

    // 3. Verify provider ownership
    // TODO: Get provider ID from user document
    // For now, we'll check if booking.providerId matches user's provider ID
    // This requires fetching the user document to get their providerId

    // 4. Validate state transition
    let newStatus: BookingStatus;

    if (action === 'accept') {
      if (booking.status !== 'pending') {
        return {
          success: false,
          error: 'Can only accept pending bookings',
          code: 'validation/invalid-status',
        };
      }
      newStatus = 'accepted';
    } else if (action === 'reject') {
      if (booking.status !== 'pending') {
        return {
          success: false,
          error: 'Can only reject pending bookings',
          code: 'validation/invalid-status',
        };
      }
      newStatus = 'rejected';
    } else if (action === 'complete') {
      if (booking.status !== 'accepted') {
        return {
          success: false,
          error: 'Can only complete accepted bookings',
          code: 'validation/invalid-status',
        };
      }
      newStatus = 'completed';
    } else {
      return {
        success: false,
        error: 'Invalid action',
        code: 'validation/invalid-action',
      };
    }

    // 5. Update booking
    await bookingRef.update({
      status: newStatus,
      updatedAt: FieldValue.serverTimestamp(),
      audit: {
        ...booking.audit,
        updatedBy: user.uid,
        reason: reason || `${action} by provider`,
      },
    });

    console.log(`✅ Booking ${action}ed: ${bookingId} by provider ${user.uid}`);

    return {
      success: true,
    };
  } catch (error: any) {
    console.error('Error processing provider decision:', error);
    return {
      success: false,
      error: 'Failed to process decision',
      code: 'internal/error',
    };
  }
}
