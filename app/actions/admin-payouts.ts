'use server';

import { getAdminFirestore } from '@/lib/firebase-admin';
import { FieldValue } from 'firebase-admin/firestore';
import { processProviderPayout } from '@/lib/paypal-payout';

/**
 * Approve and process a provider payout
 */
export async function approveProviderPayout(
  payoutId: string
): Promise<{ success: boolean; error?: string }> {
  try {
    const db = getAdminFirestore();
    const payoutRef = db.collection('payoutTransactions').doc(payoutId);
    const payoutDoc = await payoutRef.get();

    if (!payoutDoc.exists) {
      return { success: false, error: 'Payout not found' };
    }

    const payout = payoutDoc.data();

    if (payout?.status !== 'pending') {
      return { success: false, error: 'Only pending payouts can be approved' };
    }

    // Update status to processing
    await payoutRef.update({
      status: 'processing',
      processedAt: FieldValue.serverTimestamp(),
      approvedBy: 'admin',
    });

    // Process the payout via PayPal
    const payoutResult = await processProviderPayout({
      providerId: payout.providerId,
      amount: payout.amount,
      currency: payout.currency || 'EUR',
      description: `Admin approved payout for ${payout.bookingId || 'manual request'}`,
      bookingIds: payout.bookingId ? [payout.bookingId] : undefined,
      paypalEmail: payout.paypalEmail,
    });

    if (payoutResult.success) {
      // Update to completed
      await payoutRef.update({
        status: 'completed',
        paypalPaymentId: payoutResult.paypalPaymentId,
        completedAt: FieldValue.serverTimestamp(),
      });

      // If this was for a booking, mark the booking as payout processed
      if (payout.bookingId) {
        const bookingRef = db.collection('bookings').doc(payout.bookingId);
        await bookingRef.update({
          payoutProcessed: true,
          payoutId: payoutResult.payoutId,
          payoutAmount: payout.providerShare,
          payoutProcessedAt: FieldValue.serverTimestamp(),
        });
      }

      console.log('[approveProviderPayout] Payout completed:', payoutId);
      return { success: true };
    } else {
      // Update to failed
      await payoutRef.update({
        status: 'failed',
        failureReason: payoutResult.error,
      });

      return { success: false, error: payoutResult.error };
    }
  } catch (error: any) {
    console.error('[approveProviderPayout] Error:', error);
    return { success: false, error: error.message };
  }
}

/**
 * Reject a provider payout request
 */
export async function rejectProviderPayout(
  payoutId: string,
  reason: string
): Promise<{ success: boolean; error?: string }> {
  try {
    const db = getAdminFirestore();
    const payoutRef = db.collection('payoutTransactions').doc(payoutId);
    const payoutDoc = await payoutRef.get();

    if (!payoutDoc.exists) {
      return { success: false, error: 'Payout not found' };
    }

    const payout = payoutDoc.data();

    if (payout?.status !== 'pending') {
      return { success: false, error: 'Only pending payouts can be rejected' };
    }

    // Update status to cancelled
    await payoutRef.update({
      status: 'cancelled',
      failureReason: reason || 'Rejected by admin',
      rejectedAt: FieldValue.serverTimestamp(),
      rejectedBy: 'admin',
    });

    console.log('[rejectProviderPayout] Payout rejected:', payoutId, reason);
    return { success: true };
  } catch (error: any) {
    console.error('[rejectProviderPayout] Error:', error);
    return { success: false, error: error.message };
  }
}

/**
 * Get admin payout statistics
 */
export async function getAdminPayoutStats(): Promise<{
  success: boolean;
  stats?: {
    totalPending: number;
    totalProcessing: number;
    totalCompleted: number;
    totalFailed: number;
    pendingAmount: number;
    completedAmount: number;
  };
  error?: string;
}> {
  try {
    const db = getAdminFirestore();
    const payoutsRef = db.collection('payoutTransactions');
    const snapshot = await payoutsRef.get();

    let totalPending = 0;
    let totalProcessing = 0;
    let totalCompleted = 0;
    let totalFailed = 0;
    let pendingAmount = 0;
    let completedAmount = 0;

    snapshot.forEach((doc) => {
      const data = doc.data();
      const providerShare = data.providerShare || 0;

      switch (data.status) {
        case 'pending':
          totalPending++;
          pendingAmount += providerShare;
          break;
        case 'processing':
          totalProcessing++;
          break;
        case 'completed':
          totalCompleted++;
          completedAmount += providerShare;
          break;
        case 'failed':
        case 'cancelled':
          totalFailed++;
          break;
      }
    });

    return {
      success: true,
      stats: {
        totalPending,
        totalProcessing,
        totalCompleted,
        totalFailed,
        pendingAmount,
        completedAmount,
      },
    };
  } catch (error: any) {
    console.error('[getAdminPayoutStats] Error:', error);
    return { success: false, error: error.message };
  }
}

/**
 * Batch approve multiple payouts
 */
export async function batchApprovePayouts(
  payoutIds: string[]
): Promise<{ success: boolean; approved: number; failed: number; error?: string }> {
  let approved = 0;
  let failed = 0;

  for (const payoutId of payoutIds) {
    const result = await approveProviderPayout(payoutId);
    if (result.success) {
      approved++;
    } else {
      failed++;
    }
  }

  return {
    success: failed === 0,
    approved,
    failed,
  };
}

/**
 * Generate payout transactions for all completed bookings that don't have payouts yet
 */
export async function generateMissingPayouts(): Promise<{
  success: boolean;
  created: number;
  skipped: number;
  error?: string;
}> {
  try {
    const db = getAdminFirestore();
    
    // Get all completed bookings
    const bookingsRef = db.collection('bookings');
    const completedBookings = await bookingsRef
      .where('status', '==', 'COMPLETED')
      .get();

    let created = 0;
    let skipped = 0;

    for (const bookingDoc of completedBookings.docs) {
      const bookingId = bookingDoc.id;
      const booking = bookingDoc.data();

      // Check if payout already exists for this booking
      const existingPayout = await db.collection('payoutTransactions')
        .where('bookingId', '==', bookingId)
        .limit(1)
        .get();

      if (!existingPayout.empty) {
        skipped++;
        continue;
      }

      const providerId = booking.providerId;
      const bookingTotal = booking.total || 0;

      if (!providerId || bookingTotal <= 0) {
        skipped++;
        continue;
      }

      // Calculate payout split (85% provider, 15% platform)
      const platformFee = bookingTotal * 0.15;
      const providerShare = bookingTotal * 0.85;

      // Create pending payout transaction
      await db.collection('payoutTransactions').add({
        providerId,
        bookingId,
        amount: bookingTotal,
        currency: 'EUR',
        platformFee,
        providerShare,
        status: 'pending',
        payoutMethod: 'pending_setup',
        createdAt: FieldValue.serverTimestamp(),
      });

      created++;
    }

    console.log('[generateMissingPayouts] Complete:', { created, skipped });
    return { success: true, created, skipped };
  } catch (error: any) {
    console.error('[generateMissingPayouts] Error:', error);
    return { success: false, created: 0, skipped: 0, error: error.message };
  }
}
