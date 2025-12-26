export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

import { NextRequest, NextResponse } from 'next/server';
import { capturePayPalPayment } from '@/lib/paypal';
import { updateBookingPaymentStatus } from '@/lib/firestore/bookings';

/**
 * API route to capture PayPal payment after user approval
 * Called when user completes payment on PayPal
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { orderId, bookingId } = body;

    if (!orderId) {
      return NextResponse.json(
        { success: false, error: 'Order ID is required' },
        { status: 400 }
      );
    }

    console.log('[PayPal Capture API] Capturing payment:', { orderId, bookingId });

    // Capture the payment with PayPal
    const captureResult = await capturePayPalPayment(orderId);

    if (!captureResult.success) {
      console.error('[PayPal Capture API] Capture failed:', captureResult.error);
      return NextResponse.json(
        { 
          success: false, 
          error: captureResult.error || 'Payment capture failed' 
        },
        { status: 400 }
      );
    }

    // Update booking payment status in Firestore
    if (bookingId) {
      try {
        await updateBookingPaymentStatus(bookingId, {
          status: 'paid',
          transactionId: orderId,
          paidAt: new Date(),
        });
        console.log('[PayPal Capture API] Booking updated:', bookingId);
      } catch (error) {
        console.error('[PayPal Capture API] Failed to update booking:', error);
        // Don't fail the request - payment was captured successfully
      }
    }

    return NextResponse.json({
      success: true,
      transactionId: orderId,
      status: captureResult.status,
    });

  } catch (error: any) {
    console.error('[PayPal Capture API] Error:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}

/**
 * Verify payment status without capturing
 * Used to check if a payment was already captured
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const orderId = searchParams.get('orderId');

    if (!orderId) {
      return NextResponse.json(
        { success: false, error: 'Order ID is required' },
        { status: 400 }
      );
    }

    console.log('[PayPal Capture API] Verifying payment:', orderId);

    const { verifyPaymentStatus } = await import('@/lib/paypal');
    const result = await verifyPaymentStatus(orderId);

    return NextResponse.json(result);

  } catch (error: any) {
    console.error('[PayPal Capture API] Verification error:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}
