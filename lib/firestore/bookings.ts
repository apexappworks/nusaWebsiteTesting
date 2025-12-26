'use client';

import { 
  collection, 
  doc, 
  setDoc, 
  getDoc, 
  getDocs,
  query,
  where,
  orderBy,
  Timestamp,
  writeBatch
} from 'firebase/firestore';
import { db } from '@/config/config';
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
  paymentTransactionId?: string;
  paymentStatus?: 'pending' | 'paid' | 'failed' | 'refunded';
  paymentMethod?: string;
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
  paymentTransactionId?: string;
  paymentStatus?: 'pending' | 'paid' | 'failed' | 'refunded';
  paymentMethod?: string;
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
 * Submit a booking to Firestore with batch write
 */
export async function submitBooking(params: SubmitBookingParams): Promise<BookingData> {
  const { bike, pickUpDate, returnDate, currency, userId, notes, selectedPickupLocation, selectedDropoffLocation, deliveryFee, pickupFee, paymentTransactionId, paymentStatus, paymentMethod } = params;

  console.log('[submitBooking] Starting with params:', { bikeId: bike.id, userId, currency });

  if (!db) {
    console.error('[submitBooking] Firestore not initialized!');
    throw new Error('Firebase Firestore is not initialized');
  }

  console.log('[submitBooking] Firestore is initialized');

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
  const bookingsRef = collection(db, 'bookings');
  const newBookingRef = doc(bookingsRef);
  const bookingId = newBookingRef.id;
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
    ...(paymentTransactionId && { paymentTransactionId }),
    ...(paymentStatus && { paymentStatus }),
    ...(paymentMethod && { paymentMethod }),
  };

  console.log('[submitBooking] Booking data prepared:', bookingData);

  try {
    // Use batch write for atomic operations
    const batch = writeBatch(db);

    // 1. Main booking document
    batch.set(newBookingRef, bookingData);
    console.log('[submitBooking] Added to batch: /bookings/' + bookingId);

    // 2. User's booking index
    const userBookingRef = doc(db, 'users', userId, 'bookings', bookingId);
    batch.set(userBookingRef, {
      bookingId,
      createdAt: bookingData.createdAt,
      status: bookingData.status,
      bikeId: bike.id,
      total: bookingData.total
    });
    console.log('[submitBooking] Added to batch: /users/' + userId + '/bookings/' + bookingId);

    // 3. Provider's request index
    const providerRequestRef = doc(db, 'providers', bike.providerId, 'requests', bookingId);
    batch.set(providerRequestRef, {
      bookingId,
      createdAt: bookingData.createdAt,
      status: bookingData.status,
      userId,
      bikeId: bike.id,
      total: bookingData.total
    });
    console.log('[submitBooking] Added to batch: /providers/' + bike.providerId + '/requests/' + bookingId);

    // 4. Bike's booking index
    const bikeBookingRef = doc(db, 'bikes', bike.id, 'bookings', bookingId);
    batch.set(bikeBookingRef, {
      bookingId,
      userId,
      pickUpDate: bookingData.pickUpDate,
      returnDate: bookingData.returnDate,
      status: bookingData.status
    });
    console.log('[submitBooking] Added to batch: /bikes/' + bike.id + '/bookings/' + bookingId);

    // Execute batch write
    await batch.commit();
    console.log('[submitBooking] ✅ Successfully wrote to Firestore');
  } catch (error) {
    console.error('[submitBooking] ❌ Firestore write failed:', error);
    throw error;
  }

  return bookingData;
}

/**
 * Get a single booking by ID
 */
export async function getBooking(bookingId: string): Promise<BookingData | null> {
  if (!db) return null;

  try {
    const bookingRef = doc(db, 'bookings', bookingId);
    const bookingSnap = await getDoc(bookingRef);
    
    if (bookingSnap.exists()) {
      return bookingSnap.data() as BookingData;
    }
    return null;
  } catch (error) {
    console.error('[getBooking] Error:', error);
    return null;
  }
}

/**
 * Get all bookings for a user
 */
export async function getUserBookings(userId: string): Promise<BookingData[]> {
  if (!db) return [];

  try {
    const bookingsRef = collection(db, 'bookings');
    const q = query(
      bookingsRef,
      where('userId', '==', userId),
      orderBy('createdAt', 'desc')
    );
    
    const querySnapshot = await getDocs(q);
    const bookings: BookingData[] = [];
    
    querySnapshot.forEach((doc) => {
      bookings.push(doc.data() as BookingData);
    });
    
    console.log('[getUserBookings] Found', bookings.length, 'bookings for user:', userId);
    return bookings;
  } catch (error) {
    console.error('[getUserBookings] Error:', error);
    return [];
  }
}

/**
 * Cancel a booking
 */
export async function cancelBooking(
  bookingId: string, 
  userId: string,
  cancelledBy: 'user' | 'provider' = 'user'
): Promise<boolean> {
  if (!db) return false;

  try {
    const bookingRef = doc(db, 'bookings', bookingId);
    const bookingDoc = await getDoc(bookingRef);

    if (!bookingDoc.exists()) {
      console.error('[cancelBooking] Booking not found:', bookingId);
      return false;
    }

    const bookingData = bookingDoc.data() as BookingData;

    // Verify user owns this booking (or is admin)
    if (bookingData.userId !== userId && cancelledBy !== 'provider') {
      console.error('[cancelBooking] User does not own booking');
      return false;
    }

    // Update booking status
    await setDoc(bookingRef, {
      status: 'CANCELLED',
      cancelledAt: Date.now(),
      cancelledBy,
    }, { merge: true });

    console.log('[cancelBooking] Booking cancelled:', bookingId);
    return true;

  } catch (error) {
    console.error('[cancelBooking] Error:', error);
    return false;
  }
}

/**
 * Update booking payment status
 */
export async function updateBookingPaymentStatus(
  bookingId: string,
  paymentData: {
    status: 'pending' | 'paid' | 'failed' | 'refunded';
    transactionId?: string;
    paidAt?: Date;
    failureReason?: string;
  }
): Promise<boolean> {
  if (!db) return false;

  try {
    const bookingRef = doc(db, 'bookings', bookingId);
    
    const updateData: any = {
      paymentStatus: paymentData.status,
    };

    if (paymentData.transactionId) {
      updateData.paymentTransactionId = paymentData.transactionId;
    }

    if (paymentData.paidAt) {
      updateData.paidAt = Timestamp.fromDate(paymentData.paidAt);
    }

    if (paymentData.failureReason) {
      updateData.paymentFailureReason = paymentData.failureReason;
    }

    // If payment is successful, also confirm the booking
    if (paymentData.status === 'paid') {
      updateData.status = 'CONFIRMED';
    }

    await setDoc(bookingRef, updateData, { merge: true });

    console.log('[updateBookingPaymentStatus] Payment status updated:', {
      bookingId,
      status: paymentData.status,
    });

    return true;
  } catch (error) {
    console.error('[updateBookingPaymentStatus] Error:', error);
    return false;
  }
}
