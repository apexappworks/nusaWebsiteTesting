/**
 * Booking Data Model Types
 * 
 * These types match the Firestore document structure.
 * All money calculations happen server-side only.
 */

export type BookingStatus = 'pending' | 'accepted' | 'rejected' | 'canceled' | 'completed';

export type Currency = 'EUR' | 'IDR';

export type UserRole = 'user' | 'provider' | 'admin';

/**
 * Booking document in Firestore
 * Collection: bookings/{bookingId}
 */
export interface Booking {
  // IDs
  bikeId: string;
  userId: string;
  providerId: string;

  // Dates
  pickupDate: string; // ISO date string
  returnDate: string; // ISO date string
  days: number; // Computed: difference in days

  // Money (server-computed, read-only for clients)
  dailyPriceEUR: number; // Snapshot from bike at booking time
  subtotalEUR: number; // days * dailyPriceEUR
  platformFeeEUR: number; // 15% of subtotal
  providerShareEUR: number; // subtotal - platformFee

  // Display
  currency: Currency; // User's preferred currency for display
  total: number; // Display value in chosen currency

  // Status
  status: BookingStatus;

  // Timestamps (server-generated)
  createdAt: Date | { seconds: number; nanoseconds: number };
  updatedAt: Date | { seconds: number; nanoseconds: number };

  // Audit trail
  audit: {
    createdBy: string; // userId
    updatedBy?: string; // userId
    reason?: string; // For cancellations/rejections
  };

  // Optional: Bike snapshot for display
  bikeTitle?: string;
  bikeImage?: string;

  // Delivery & Pickup
  selectedPickupLocation?: string;
  selectedDropoffLocation?: string;
  deliveryFee?: number;
  pickupFee?: number;
}

/**
 * User document in Firestore
 * Collection: users/{userId}
 */
export interface FirestoreUser {
  displayName: string;
  email: string;
  role: UserRole;
  providerId?: string; // If user is a provider
  verified?: boolean; // For providers
  createdAt?: Date | { seconds: number; nanoseconds: number };
  updatedAt?: Date | { seconds: number; nanoseconds: number };
}

/**
 * Provider document in Firestore (optional for Phase 7)
 * Collection: providers/{providerId}
 */
export interface Provider {
  ownerUserId: string;
  verified: boolean;
  commissionPct: number; // Default 15
  businessName?: string;
  createdAt?: Date | { seconds: number; nanoseconds: number };
  updatedAt?: Date | { seconds: number; nanoseconds: number };
}

/**
 * Bike document in Firestore
 * Extended from existing Bike type
 */
export interface FirestoreBike {
  id: string;
  providerId: string;
  title: string;
  dailyPriceEUR: number;
  area: string;
  type: string;
  rating?: number;
  images: string[];
  specs: {
    engineCC?: number;
    transmission?: string;
    helmetIncluded?: boolean;
    depositEUR?: number;
    surfRack?: boolean;
    mobileHolder?: boolean;
    [key: string]: any;
  };
  delivery?: {
    freeDelivery: boolean;
    paidDelivery: boolean;
    deliveryFee?: number;
  };
  pickup?: {
    freePickup: boolean;
    paidPickup: boolean;
    pickupFee?: number;
  };
  locations?: Array<{
    name: string;
    lat: number;
    lng: number;
  }>;
  active: boolean; // Only active bikes are publicly readable
  createdAt?: Date | { seconds: number; nanoseconds: number };
  updatedAt?: Date | { seconds: number; nanoseconds: number };
}

/**
 * Server Action Input Types
 */

export interface CreateBookingInput {
  bikeId: string;
  pickupDate: string; // ISO date
  returnDate: string; // ISO date
  currency: Currency;
}

export interface CreateBookingResult {
  success: boolean;
  bookingId?: string;
  error?: string;
  code?: string;
}

export interface CancelBookingInput {
  bookingId: string;
  reason?: string;
}

export interface CancelBookingResult {
  success: boolean;
  error?: string;
  code?: string;
}

export type ProviderAction = 'accept' | 'reject' | 'complete';

export interface ProviderDecisionInput {
  bookingId: string;
  action: ProviderAction;
  reason?: string; // For rejections
}

export interface ProviderDecisionResult {
  success: boolean;
  error?: string;
  code?: string;
}

/**
 * Booking State Machine
 * 
 * Allowed transitions:
 * - pending → accepted (provider)
 * - pending → rejected (provider)
 * - pending → canceled (user)
 * - accepted → completed (provider)
 * - accepted → canceled (user)
 */
export const BOOKING_TRANSITIONS: Record<BookingStatus, BookingStatus[]> = {
  pending: ['accepted', 'rejected', 'canceled'],
  accepted: ['completed', 'canceled'],
  rejected: [], // Terminal state
  canceled: [], // Terminal state
  completed: [], // Terminal state
};

/**
 * Commission calculation
 */
export const PLATFORM_COMMISSION_PCT = 0.15; // 15%
export const PROVIDER_SHARE_PCT = 0.85; // 85%

/**
 * Validation constants
 */
export const MAX_BOOKING_DAYS = 30;
export const MIN_BOOKING_DAYS = 1;
