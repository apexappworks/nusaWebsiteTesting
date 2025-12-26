'use server';

import { getAdminFirestore } from '@/lib/firebase-admin';
import { FieldValue } from 'firebase-admin/firestore';

// ============================================
// TYPES
// ============================================

export type BookingStatus = 'PENDING' | 'ACCEPTED' | 'REJECTED' | 'CANCELLED' | 'COMPLETED';

export interface UpdateBookingStatusInput {
  bookingId: string;
  status: BookingStatus;
  reason?: string;
}

export interface BikeFormData {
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
  
  // Predefined Features (checkboxes)
  features: string[]; // e.g., ['ABS brakes', 'USB charging', 'Storage box']
  
  // Additional Specifications
  surfRackAvailable: boolean;
  phoneHolderAvailable: boolean;
  
  // Delivery & Pickup Options
  freeDelivery: boolean;
  paidDelivery: boolean;
  deliveryFeeEUR?: number; // Required if paidDelivery is true
  
  // Pickup Service Options
  freePickup: boolean;
  paidPickup: boolean;
  pickupFeeEUR?: number; // Required if paidPickup is true
  pickupLocations: string[]; // Array of locations (e.g., ['Mataram', 'Senggigi', 'Airport'])
  
  // Cancellation Policy
  cancellationPolicy: 'flexible' | 'standard' | 'restrictive';
  
  images?: string[];
}

export interface BikeUpdateData extends Partial<BikeFormData> {
  active?: boolean;
}

// ============================================
// BOOKING MANAGEMENT
// ============================================

/**
 * Accept a booking request (PENDING → ACCEPTED)
 */
export async function acceptBooking(input: UpdateBookingStatusInput) {
  try {
    const { bookingId, reason } = input;

    const db = getAdminFirestore();
    const bookingRef = db.collection('bookings').doc(bookingId);
    const snapshot = await bookingRef.get();

    if (!snapshot.exists) {
      return { success: false, error: 'Booking not found' };
    }

    const booking = snapshot.data();

    // Verify status (case-insensitive)
    if (booking?.status?.toUpperCase() !== 'PENDING') {
      return { success: false, error: 'Only pending bookings can be accepted' };
    }

    // Update booking in Firestore
    const updateData: any = {
      status: 'CONFIRMED',
      acceptedAt: FieldValue.serverTimestamp(),
      acceptedBy: 'provider',
      updatedAt: FieldValue.serverTimestamp(),
    };

    if (reason) {
      updateData.acceptReason = reason;
    }

    await bookingRef.update(updateData);

    console.log('[acceptBooking] Booking accepted:', bookingId);
    return { success: true };
  } catch (error) {
    console.error('[acceptBooking] Error:', error);
    return { success: false, error: 'Failed to accept booking' };
  }
}

/**
 * Reject a booking request (PENDING → REJECTED)
 */
export async function rejectBooking(input: UpdateBookingStatusInput) {
  try {
    const { bookingId, reason } = input;

    const db = getAdminFirestore();
    const bookingRef = db.collection('bookings').doc(bookingId);
    const snapshot = await bookingRef.get();

    if (!snapshot.exists) {
      return { success: false, error: 'Booking not found' };
    }

    const booking = snapshot.data();

    // Verify status (case-insensitive)
    if (booking?.status?.toUpperCase() !== 'PENDING') {
      return { success: false, error: 'Only pending bookings can be rejected' };
    }

    // Update booking in Firestore
    const updateData: any = {
      status: 'REJECTED',
      rejectedAt: FieldValue.serverTimestamp(),
      rejectedBy: 'provider',
      updatedAt: FieldValue.serverTimestamp(),
    };

    if (reason) {
      updateData.rejectReason = reason;
    }

    await bookingRef.update(updateData);

    console.log('[rejectBooking] Booking rejected:', bookingId);
    return { success: true };
  } catch (error) {
    console.error('[rejectBooking] Error:', error);
    return { success: false, error: 'Failed to reject booking' };
  }
}

/**
 * Complete a booking (ACCEPTED/CONFIRMED → COMPLETED)
 * Automatically triggers payout to provider if auto-payout is enabled
 */
export async function completeBooking(input: UpdateBookingStatusInput) {
  try {
    const { bookingId, reason } = input;

    const db = getAdminFirestore();
    const bookingRef = db.collection('bookings').doc(bookingId);
    const snapshot = await bookingRef.get();

    if (!snapshot.exists) {
      return { success: false, error: 'Booking not found' };
    }

    const booking = snapshot.data();

    // Verify status (case-insensitive, allow both ACCEPTED and CONFIRMED)
    const currentStatus = booking?.status?.toUpperCase();
    if (currentStatus !== 'ACCEPTED' && currentStatus !== 'CONFIRMED') {
      return { success: false, error: 'Only accepted/confirmed bookings can be completed' };
    }

    // Update booking in Firestore
    const updateData: any = {
      status: 'COMPLETED',
      completedAt: FieldValue.serverTimestamp(),
      completedBy: 'provider',
      updatedAt: FieldValue.serverTimestamp(),
    };

    if (reason) {
      updateData.completionNotes = reason;
    }

    await bookingRef.update(updateData);

    console.log('[completeBooking] Booking completed:', bookingId);

    // Trigger automatic payout (async, don't wait for it)
    try {
      const { processBookingPayout } = await import('@/app/actions/payouts');
      processBookingPayout(bookingId).then((result) => {
        if (result.success) {
          console.log('[completeBooking] Auto-payout triggered:', result.payoutId);
        } else {
          console.log('[completeBooking] Auto-payout skipped or failed:', result.error);
        }
      });
    } catch (payoutError) {
      console.error('[completeBooking] Payout trigger error:', payoutError);
      // Don't fail the completion if payout fails
    }

    return { success: true };
  } catch (error) {
    console.error('[completeBooking] Error:', error);
    return { success: false, error: 'Failed to complete booking' };
  }
}

// ============================================
// BIKE MANAGEMENT (FIRESTORE)
// ============================================

/**
 * Add a new bike to provider's inventory
 */
export async function addBike(providerId: string, bikeData: BikeFormData) {
  try {
    console.log('[addBike] Starting with providerId:', providerId);
    console.log('[addBike] Bike data:', JSON.stringify(bikeData, null, 2));
    
    const db = getAdminFirestore();

    // Ensure images is an empty array if not provided and structure pickup/delivery properly
    const bikeDoc = {
      ...bikeData,
      images: bikeData.images || [],
      // Structure delivery object
      delivery: {
        freeDelivery: bikeData.freeDelivery,
        paidDelivery: bikeData.paidDelivery,
        ...(bikeData.deliveryFeeEUR && { deliveryFee: bikeData.deliveryFeeEUR })
      },
      // Structure pickup object
      pickup: {
        freePickup: bikeData.freePickup,
        paidPickup: bikeData.paidPickup,
        ...(bikeData.pickupFeeEUR && { pickupFee: bikeData.pickupFeeEUR })
      },
      // Convert pickupLocations to locations array format
      ...(bikeData.pickupLocations && bikeData.pickupLocations.length > 0 && {
        locations: bikeData.pickupLocations.map(location => ({
          name: location,
          lat: 0, // Placeholder - in real implementation you'd geocode these
          lng: 0
        }))
      }),
      providerId,
      active: true,
      rating: 0,
      reviewsCount: 0,
      createdAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp(),
    };

    console.log('[addBike] Adding to Firestore...');
    const docRef = await db.collection('bikes').add(bikeDoc);
    console.log('[addBike] Firestore doc created:', docRef.id);
    console.log('[addBike] Bike is now searchable and visible to users');

    console.log('[addBike] Success! Bike ID:', docRef.id);
    return { success: true, bikeId: docRef.id };
  } catch (error: any) {
    console.error('[addBike] Error:', error);
    console.error('[addBike] Error message:', error?.message);
    console.error('[addBike] Error stack:', error?.stack);
    return { success: false, error: error?.message || 'Failed to add bike' };
  }
}

/**
 * Update an existing bike
 */
export async function updateBike(bikeId: string, bikeData: BikeUpdateData) {
  try {
    console.log('[updateBike] Starting with bikeId:', bikeId);
    console.log('[updateBike] Update data:', JSON.stringify(bikeData, null, 2));
    
    const db = getAdminFirestore();
    const bikeRef = db.collection('bikes').doc(bikeId);
    
    // Ensure images is handled properly and structure pickup/delivery
    const updateData: any = {
      ...bikeData,
      ...(bikeData.images !== undefined && { images: bikeData.images || [] }),
      updatedAt: FieldValue.serverTimestamp(),
    };

    // Structure delivery object if delivery fields are present
    if (bikeData.freeDelivery !== undefined || bikeData.paidDelivery !== undefined || bikeData.deliveryFeeEUR !== undefined) {
      updateData.delivery = {
        freeDelivery: bikeData.freeDelivery ?? false,
        paidDelivery: bikeData.paidDelivery ?? false,
        ...(bikeData.deliveryFeeEUR && { deliveryFee: bikeData.deliveryFeeEUR })
      };
    }

    // Structure pickup object if pickup fields are present
    if (bikeData.freePickup !== undefined || bikeData.paidPickup !== undefined || bikeData.pickupFeeEUR !== undefined) {
      updateData.pickup = {
        freePickup: bikeData.freePickup ?? false,
        paidPickup: bikeData.paidPickup ?? false,
        ...(bikeData.pickupFeeEUR && { pickupFee: bikeData.pickupFeeEUR })
      };
    }

    // Convert pickupLocations to locations array format
    if (bikeData.pickupLocations !== undefined) {
      if (bikeData.pickupLocations.length > 0) {
        updateData.locations = bikeData.pickupLocations.map(location => ({
          name: location,
          lat: 0, // Placeholder - in real implementation you'd geocode these
          lng: 0
        }));
      } else {
        updateData.locations = [];
      }
    }
    
    console.log('[updateBike] Updating Firestore...');
    await bikeRef.update(updateData);
    console.log('[updateBike] Firestore update successful');
    console.log('[updateBike] Changes are now visible in search results');

    console.log('[updateBike] Success!');
    return { success: true };
  } catch (error: any) {
    console.error('[updateBike] Error:', error);
    console.error('[updateBike] Error message:', error?.message);
    console.error('[updateBike] Error stack:', error?.stack);
    return { success: false, error: error?.message || 'Failed to update bike' };
  }
}

/**
 * Delete a bike (soft delete by setting active: false)
 */
export async function deleteBike(bikeId: string) {
  try {
    console.log('[deleteBike] Starting with bikeId:', bikeId);
    
    const db = getAdminFirestore();
    const bikeRef = db.collection('bikes').doc(bikeId);
    
    console.log('[deleteBike] Soft deleting bike in Firestore...');
    await bikeRef.update({
      active: false,
      updatedAt: FieldValue.serverTimestamp(),
    });
    console.log('[deleteBike] Firestore update successful');
    console.log('[deleteBike] Bike removed from search results');

    console.log('[deleteBike] Success!');
    return { success: true };
  } catch (error: any) {
    console.error('[deleteBike] Error:', error);
    console.error('[deleteBike] Error message:', error?.message);
    return { success: false, error: error?.message || 'Failed to delete bike' };
  }
}

/**
 * Toggle bike availability
 */
export async function toggleBikeAvailability(bikeId: string, available: boolean) {
  try {
    console.log('[toggleBikeAvailability] Starting with bikeId:', bikeId, 'available:', available);
    
    const db = getAdminFirestore();
    const bikeRef = db.collection('bikes').doc(bikeId);
    
    console.log('[toggleBikeAvailability] Updating Firestore...');
    await bikeRef.update({
      active: available,
      updatedAt: FieldValue.serverTimestamp(),
    });
    console.log('[toggleBikeAvailability] Firestore update successful');
    console.log('[toggleBikeAvailability] Availability updated in search results');

    console.log('[toggleBikeAvailability] Success!');
    return { success: true };
  } catch (error: any) {
    console.error('[toggleBikeAvailability] Error:', error);
    console.error('[toggleBikeAvailability] Error message:', error?.message);
    return { success: false, error: error?.message || 'Failed to toggle availability' };
  }
}

/**
 * Update bike pricing
 */
export async function updateBikePricing(bikeId: string, dailyPriceEUR: number, depositEUR?: number) {
  try {
    const db = getAdminFirestore();

    const updates: any = {
      dailyPriceEUR,
      updatedAt: FieldValue.serverTimestamp(),
    };

    if (depositEUR !== undefined) {
      updates.depositEUR = depositEUR;
    }

    // Update Firestore
    const bikeRef = db.collection('bikes').doc(bikeId);
    await bikeRef.update(updates);

    return { success: true };
  } catch (error) {
    console.error('[updateBikePricing] Error:', error);
    return { success: false, error: 'Failed to update pricing' };
  }
}
