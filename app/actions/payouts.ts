'use server';

import { getAdminFirestore } from '@/lib/firebase-admin';
import { FieldValue } from 'firebase-admin/firestore';
import {
  createProviderRegistrationLink,
  getProviderPayPalStatus,
  processProviderPayout,
  calculatePayoutSplit,
  isPayoutSandboxMode,
  validatePayPalEmail,
} from '@/lib/paypal-payout';
import {
  createPayPalCheckout as createPayPalCheckoutInternal,
  isPayPalSandboxMode,
  PayPalPaymentRequest,
  PayPalCheckoutSession,
} from '@/lib/paypal';
import {
  ProviderPayoutSettings,
  PayoutTransaction,
  PayoutSummary,
  PayPalRegistrationLink,
} from '@/lib/types/payout';

// ============================================
// PROVIDER PAYOUT SETTINGS
// ============================================

/**
 * Get provider's payout settings
 */
export async function getProviderPayoutSettings(
  providerId: string
): Promise<{ success: boolean; settings?: ProviderPayoutSettings; error?: string }> {
  try {
    const db = getAdminFirestore();
    const settingsRef = db.collection('providerPayoutSettings').doc(providerId);
    const doc = await settingsRef.get();

    if (!doc.exists) {
      // Return default settings if none exist
      return {
        success: true,
        settings: {
          providerId,
          payoutMethod: 'none',
          autoPayoutEnabled: false,
          minimumPayoutAmount: 50,
          payoutFrequency: 'weekly',
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      };
    }

    const data = doc.data();
    return {
      success: true,
      settings: {
        providerId: data?.providerId || providerId,
        payoutMethod: data?.payoutMethod || 'none',
        paypal: data?.paypal,
        bankAccount: data?.bankAccount,
        autoPayoutEnabled: data?.autoPayoutEnabled ?? false,
        minimumPayoutAmount: data?.minimumPayoutAmount ?? 50,
        payoutFrequency: data?.payoutFrequency || 'weekly',
        createdAt: data?.createdAt?.toDate() || new Date(),
        updatedAt: data?.updatedAt?.toDate() || new Date(),
      },
    };
  } catch (error: any) {
    console.error('[getProviderPayoutSettings] Error:', error);
    return { success: false, error: error.message };
  }
}

/**
 * Save provider's payout settings
 */
export async function saveProviderPayoutSettings(
  providerId: string,
  settings: Partial<ProviderPayoutSettings>
): Promise<{ success: boolean; error?: string }> {
  try {
    const db = getAdminFirestore();
    const settingsRef = db.collection('providerPayoutSettings').doc(providerId);

    await settingsRef.set(
      {
        ...settings,
        providerId,
        updatedAt: FieldValue.serverTimestamp(),
      },
      { merge: true }
    );

    console.log('[saveProviderPayoutSettings] Saved settings for provider:', providerId);
    return { success: true };
  } catch (error: any) {
    console.error('[saveProviderPayoutSettings] Error:', error);
    return { success: false, error: error.message };
  }
}

/**
 * Connect PayPal account for provider
 */
export async function connectPayPalAccount(
  providerId: string,
  paypalEmail: string,
  name: string
): Promise<{ success: boolean; link?: PayPalRegistrationLink; error?: string }> {
  try {
    // Validate PayPal email format
    if (!validatePayPalEmail(paypalEmail)) {
      return { success: false, error: 'Invalid email format' };
    }

    const link = await createProviderRegistrationLink(providerId, paypalEmail, name);
    
    // Store the PayPal info in Firestore
    const db = getAdminFirestore();
    await db.collection('providerPayoutSettings').doc(providerId).set(
      {
        providerId,
        payoutMethod: 'paypal',
        paypal: {
          payeeId: providerId,
          email: paypalEmail,
          status: 'active', // PayPal accounts are active once email is provided
          registeredAt: FieldValue.serverTimestamp(),
          verifiedAt: FieldValue.serverTimestamp(),
        },
        autoPayoutEnabled: true,
        updatedAt: FieldValue.serverTimestamp(),
      },
      { merge: true }
    );

    console.log('[connectPayPalAccount] PayPal connected for:', providerId);
    return { success: true, link };
  } catch (error: any) {
    console.error('[connectPayPalAccount] Error:', error);
    return { success: false, error: error.message };
  }
}

/**
 * Verify provider's PayPal account status
 */
export async function verifyProviderPayPalAccount(
  providerId: string
): Promise<{ success: boolean; status?: string; error?: string }> {
  try {
    // Get current settings to check PayPal email
    const settingsResult = await getProviderPayoutSettings(providerId);
    const paypalEmail = settingsResult.settings?.paypal?.email;

    const paypalStatus = await getProviderPayPalStatus(providerId, paypalEmail);

    if (!paypalStatus) {
      return { success: false, error: 'PayPal account not found' };
    }

    // Update settings with verified status
    const db = getAdminFirestore();
    await db.collection('providerPayoutSettings').doc(providerId).set(
      {
        paypal: {
          payeeId: providerId,
          email: paypalStatus.email,
          status: paypalStatus.status,
          registeredAt: paypalStatus.registeredAt,
          verifiedAt: paypalStatus.verifiedAt || FieldValue.serverTimestamp(),
        },
        autoPayoutEnabled: paypalStatus.status === 'active',
        updatedAt: FieldValue.serverTimestamp(),
      },
      { merge: true }
    );

    console.log('[verifyProviderPayPalAccount] Verified:', providerId, paypalStatus.status);
    return { success: true, status: paypalStatus.status };
  } catch (error: any) {
    console.error('[verifyProviderPayPalAccount] Error:', error);
    return { success: false, error: error.message };
  }
}

// ============================================
// PAYOUT PROCESSING
// ============================================

/**
 * Process payout for a completed booking
 * This is triggered automatically when a booking is marked as completed
 * Creates a pending payout transaction for admin approval
 */
export async function processBookingPayout(
  bookingId: string
): Promise<{ success: boolean; payoutId?: string; error?: string }> {
  try {
    const db = getAdminFirestore();

    // Get booking details
    const bookingRef = db.collection('bookings').doc(bookingId);
    const bookingDoc = await bookingRef.get();

    if (!bookingDoc.exists) {
      return { success: false, error: 'Booking not found' };
    }

    const booking = bookingDoc.data();
    
    // Check if booking is completed
    if (booking?.status?.toUpperCase() !== 'COMPLETED') {
      return { success: false, error: 'Booking is not completed' };
    }

    // Check if payout already exists for this booking
    const existingPayout = await db.collection('payoutTransactions')
      .where('bookingId', '==', bookingId)
      .limit(1)
      .get();

    if (!existingPayout.empty) {
      return { success: false, error: 'Payout already exists for this booking' };
    }

    const providerId = booking?.providerId;
    const bookingTotal = booking?.total || 0;

    if (!providerId || bookingTotal <= 0) {
      return { success: false, error: 'Invalid booking data' };
    }

    // Calculate payout split (85% provider, 15% platform)
    const { platformFee, providerShare } = calculatePayoutSplit(bookingTotal);

    // Get provider payout settings to determine payout method
    const settingsResult = await getProviderPayoutSettings(providerId);
    const settings = settingsResult.settings;
    const payoutMethod = settings?.payoutMethod || 'pending_setup';

    // Always create a pending payout transaction for admin approval
    const payoutRef = await db.collection('payoutTransactions').add({
      providerId,
      bookingId,
      amount: bookingTotal,
      currency: 'EUR',
      platformFee,
      providerShare,
      status: 'pending', // Always pending for admin approval
      payoutMethod,
      isAutoPayoutEligible: settings?.autoPayoutEnabled && settings?.paypal?.status === 'active',
      paypalEmail: settings?.paypal?.email,
      createdAt: FieldValue.serverTimestamp(),
    });

    console.log('[processBookingPayout] Pending payout created:', {
      payoutId: payoutRef.id,
      bookingId,
      providerId,
      providerShare,
    });

    return { success: true, payoutId: payoutRef.id };
  } catch (error: any) {
    console.error('[processBookingPayout] Error:', error);
    return { success: false, error: error.message };
  }
}

/**
 * Get provider's payout history
 */
export async function getProviderPayoutHistory(
  providerId: string,
  limit: number = 50
): Promise<{ success: boolean; transactions?: PayoutTransaction[]; error?: string }> {
  try {
    const db = getAdminFirestore();
    const transactionsRef = db.collection('payoutTransactions');
    const query = transactionsRef
      .where('providerId', '==', providerId)
      .orderBy('createdAt', 'desc')
      .limit(limit);

    const snapshot = await query.get();
    const transactions: PayoutTransaction[] = [];

    snapshot.forEach((doc) => {
      const data = doc.data();
      transactions.push({
        id: doc.id,
        providerId: data.providerId,
        bookingId: data.bookingId,
        amount: data.amount,
        currency: data.currency,
        platformFee: data.platformFee,
        providerShare: data.providerShare,
        status: data.status,
        payoutMethod: data.payoutMethod,
        paypalPaymentId: data.paypalPaymentId,
        failureReason: data.failureReason,
        createdAt: data.createdAt?.toDate() || new Date(),
        processedAt: data.processedAt?.toDate(),
        completedAt: data.completedAt?.toDate(),
      });
    });

    return { success: true, transactions };
  } catch (error: any) {
    console.error('[getProviderPayoutHistory] Error:', error);
    return { success: false, error: error.message };
  }
}

/**
 * Get provider's payout summary
 */
export async function getProviderPayoutSummary(
  providerId: string
): Promise<{ success: boolean; summary?: PayoutSummary; error?: string }> {
  try {
    const db = getAdminFirestore();

    // Get all completed bookings for provider
    const bookingsRef = db.collection('bookings');
    const bookingsQuery = bookingsRef
      .where('providerId', '==', providerId)
      .where('status', '==', 'COMPLETED');
    const bookingsSnapshot = await bookingsQuery.get();

    let totalEarnings = 0;
    bookingsSnapshot.forEach((doc) => {
      const data = doc.data();
      totalEarnings += (data.total || 0) * 0.85; // Provider's 85% share
    });

    // Get all completed payouts
    const payoutsRef = db.collection('payoutTransactions');
    const payoutsQuery = payoutsRef
      .where('providerId', '==', providerId)
      .where('status', '==', 'completed');
    const payoutsSnapshot = await payoutsQuery.get();

    let totalPaidOut = 0;
    let lastPayoutDate: Date | undefined;
    let lastPayoutAmount: number | undefined;

    payoutsSnapshot.forEach((doc) => {
      const data = doc.data();
      totalPaidOut += data.providerShare || 0;
      
      const completedAt = data.completedAt?.toDate();
      if (completedAt && (!lastPayoutDate || completedAt > lastPayoutDate)) {
        lastPayoutDate = completedAt;
        lastPayoutAmount = data.providerShare;
      }
    });

    // Get pending payouts
    const pendingQuery = payoutsRef
      .where('providerId', '==', providerId)
      .where('status', 'in', ['pending', 'processing']);
    const pendingSnapshot = await pendingQuery.get();

    let pendingPayout = 0;
    pendingSnapshot.forEach((doc) => {
      const data = doc.data();
      pendingPayout += data.providerShare || 0;
    });

    const availableForPayout = totalEarnings - totalPaidOut - pendingPayout;

    return {
      success: true,
      summary: {
        providerId,
        totalEarnings,
        totalPaidOut,
        pendingPayout,
        availableForPayout: Math.max(0, availableForPayout),
        lastPayoutDate,
        lastPayoutAmount,
      },
    };
  } catch (error: any) {
    console.error('[getProviderPayoutSummary] Error:', error);
    return { success: false, error: error.message };
  }
}

/**
 * Request manual payout (for providers who want to withdraw available balance)
 */
export async function requestManualPayout(
  providerId: string,
  amount: number
): Promise<{ success: boolean; payoutId?: string; error?: string }> {
  try {
    // Get payout summary to check available balance
    const summaryResult = await getProviderPayoutSummary(providerId);
    if (!summaryResult.success || !summaryResult.summary) {
      return { success: false, error: 'Could not get payout summary' };
    }

    if (amount > summaryResult.summary.availableForPayout) {
      return { success: false, error: 'Insufficient available balance' };
    }

    // Get payout settings
    const settingsResult = await getProviderPayoutSettings(providerId);
    if (!settingsResult.success || !settingsResult.settings) {
      return { success: false, error: 'Payout settings not found' };
    }

    const settings = settingsResult.settings;
    
    if (settings.payoutMethod !== 'paypal' || settings.paypal?.status !== 'active') {
      return { success: false, error: 'PayPal account not active' };
    }

    if (amount < settings.minimumPayoutAmount) {
      return { success: false, error: `Minimum payout amount is €${settings.minimumPayoutAmount}` };
    }

    // Process payout
    const payoutResult = await processProviderPayout({
      providerId,
      amount: amount / 0.85, // Convert provider share back to total
      currency: 'EUR',
      description: 'Manual payout request',
      paypalEmail: settings.paypal?.email,
    });

    if (!payoutResult.success) {
      return { success: false, error: payoutResult.error };
    }

    // Record transaction
    const db = getAdminFirestore();
    await db.collection('payoutTransactions').add({
      providerId,
      amount: amount / 0.85,
      currency: 'EUR',
      platformFee: (amount / 0.85) * 0.15,
      providerShare: amount,
      status: payoutResult.status,
      payoutMethod: 'paypal',
      paypalPaymentId: payoutResult.paypalPaymentId,
      isManualRequest: true,
      createdAt: FieldValue.serverTimestamp(),
      processedAt: FieldValue.serverTimestamp(),
    });

    return { success: true, payoutId: payoutResult.payoutId };
  } catch (error: any) {
    console.error('[requestManualPayout] Error:', error);
    return { success: false, error: error.message };
  }
}

/**
 * Check if payout system is in sandbox mode
 */
export async function isPayoutSystemInSandboxMode(): Promise<boolean> {
  return isPayoutSandboxMode();
}

// ============================================
// PAYPAL CHECKOUT (Customer Payments)
// ============================================

/**
 * Create a PayPal checkout session for customer payment
 * This is a server action that can access server-side environment variables
 */
export async function createPayPalCheckoutSession(
  request: PayPalPaymentRequest
): Promise<{ success: boolean; session?: PayPalCheckoutSession; error?: string }> {
  try {
    console.log('[createPayPalCheckoutSession] Creating checkout for:', request.bookingId);
    
    const session = await createPayPalCheckoutInternal(request);
    
    return {
      success: true,
      session,
    };
  } catch (error: any) {
    console.error('[createPayPalCheckoutSession] Error:', error);
    return {
      success: false,
      error: error.message || 'Failed to create PayPal checkout',
    };
  }
}

/**
 * Check if PayPal is in sandbox mode
 */
export async function isPayPalInSandboxMode(): Promise<boolean> {
  return isPayPalSandboxMode();
}
