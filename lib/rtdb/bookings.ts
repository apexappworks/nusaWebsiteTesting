'use client';

import { ref, push, update, get, child } from 'firebase/database';
import { rtdb } from '@/config/config';
import { Bike } from '@/lib/types';

export interface BookingData {
  bookingId: string;
  userId: string;
  bikeId: string;
  providerId: string;
  area: string;
  currency: 'EUR' | 'IDR';
  pickUpDate: string; // ISO 8601
  returnDate: string; // ISO 8601
  days: number;
  pricePerDay: number;
  total: number;
  status: 'PENDING' | 'CONFIRMED' | 'CANCELLED';
  createdAt: number;
  createdBy: 'user';
  notes?: string;
  cancelledAt?: number;
  cancelledBy?: 'user' | 'provider';
  selectedPickupLocation?: string;
  selectedDropoffLocation?: string;
  deliveryFee?: number;
  pickupFee?: number;
}

export interface SubmitBookingParams {
  bike: Bike;
  pickUpDate: Date;
  returnDate: Date;
  currency: 'EUR' | 'IDR';
  userId: string;
  notes?: string;
  selectedPickupLocation?: string;
  selectedDropoffLocation?: string;
  deliveryFee?: number;
  pickupFee?: number;
}

/**
 * Validate booking dates
 */
export function validateBookingDates(pickUpDate: Date, returnDate: Date): string | null {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  if (pickUpDate < today) {
    return 'booking.validation.pickupPast';
  }

  if (returnDate <= pickUpDate) {
    return 'booking.validation.invalidDates';
  }

  const days = Math.ceil((returnDate.getTime() - pickUpDate.getTime()) / (1000 * 60 * 60 * 24));
  if (days < 1) {
    return 'booking.validation.minOneDayRequired';
  }

  return null;
}

/**
 * Calculate booking details
 */
export function calculateBookingDetails(
  pickUpDate: Date,
  returnDate: Date,
  pricePerDay: number
): { days: number; total: number } {
  const days = Math.max(1, Math.ceil((returnDate.getTime() - pickUpDate.getTime()) / (1000 * 60 * 60 * 24)));
  const total = days * pricePerDay;
  return { days, total };
}

/**
 * Submit a booking with multi-location fan-out write
 */
export async function submitBooking(params: SubmitBookingParams): Promise<BookingData> {
  const { bike, pickUpDate, returnDate, currency, userId, notes, selectedPickupLocation, selectedDropoffLocation, deliveryFee, pickupFee } = params;

  console.log('[submitBooking] Starting with params:', { bikeId: bike.id, userId, currency });

  if (!rtdb) {
    console.error('[submitBooking] RTDB not initialized!');
    throw new Error('Firebase Realtime Database is not initialized');
  }

  console.log('[submitBooking] RTDB is initialized');

  // Validate dates
  const validationError = validateBookingDates(pickUpDate, returnDate);
  if (validationError) {
    console.error('[submitBooking] Date validation failed:', validationError);
    throw new Error(validationError);
  }

  console.log('[submitBooking] Dates validated successfully');

  // Calculate booking details
  let { days, total } = calculateBookingDetails(pickUpDate, returnDate, bike.dailyPriceEUR);
  
  // Add delivery and pickup fees to total
  if (deliveryFee) total += deliveryFee;
  if (pickupFee) total += pickupFee;
  
  console.log('[submitBooking] Calculated:', { days, total, deliveryFee, pickupFee });

  // Generate new booking ID
  const newBookingRef = push(child(ref(rtdb), 'bookings'));
  const bookingId = newBookingRef.key!;
  console.log('[submitBooking] Generated booking ID:', bookingId);

  // Build booking object
  const area = (bike as any).location?.area || (bike as any).area || 'Lombok';
  const bookingData: BookingData = {
    bookingId,
    userId,
    bikeId: bike.id,
    providerId: bike.providerId,
    area,
    currency,
    pickUpDate: pickUpDate.toISOString(),
    returnDate: returnDate.toISOString(),
    days,
    pricePerDay: bike.dailyPriceEUR,
    total,
    status: 'PENDING',
    createdAt: Date.now(),
    createdBy: 'user',
    ...(notes && { notes }),
    ...(selectedPickupLocation && { selectedPickupLocation }),
    ...(selectedDropoffLocation && { selectedDropoffLocation }),
    ...(deliveryFee && { deliveryFee }),
    ...(pickupFee && { pickupFee }),
  };

  console.log('[submitBooking] Booking data prepared:', bookingData);

  // Multi-location update (fan-out)
  const updates: Record<string, any> = {
    [`/bookings/${bookingId}`]: bookingData,
    [`/users/${userId}/bookings/${bookingId}`]: true,
    [`/providers/${bike.providerId}/requests/${bookingId}`]: true,
    [`/catalog/bikeBookings/${bike.id}/${bookingId}`]: true,
  };

  console.log('[submitBooking] Preparing multi-location write to paths:', Object.keys(updates));

  try {
    // Execute atomic multi-location write
    await update(ref(rtdb), updates);
    console.log('[submitBooking] ✅ Successfully wrote to database');
  } catch (error) {
    console.error('[submitBooking] ❌ Database write failed:', error);
    throw error;
  }

  return bookingData;
}

/**
 * Get a single booking by ID
 */
export async function getBooking(bookingId: string): Promise<BookingData | null> {
  if (!rtdb) return null;

  const snapshot = await get(ref(rtdb, `bookings/${bookingId}`));
  if (snapshot.exists()) {
    return snapshot.val() as BookingData;
  }
  return null;
}
