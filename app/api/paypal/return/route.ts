export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

import { NextRequest, NextResponse } from 'next/server';
import { capturePayPalPayment } from '@/lib/paypal';
import { updateBookingPaymentStatus } from '@/lib/firestore/bookings';

/**
 * PayPal return URL handler
 * Called when user completes payment and returns from PayPal
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const token = searchParams.get('token'); // PayPal order ID
    const bookingId = searchParams.get('bookingId');

    console.log('[PayPal Return] User returned from PayPal:', { token, bookingId });

    if (!token) {
      // Redirect to error page
      return NextResponse.redirect(new URL('/en/payment-error?reason=no_token', request.url));
    }

    // Capture the payment
    const captureResult = await capturePayPalPayment(token);

    if (!captureResult.success) {
      console.error('[PayPal Return] Capture failed:', captureResult.error);
      return NextResponse.redirect(
        new URL(`/en/payment-error?reason=capture_failed&orderId=${token}`, request.url)
      );
    }

    // Update booking if bookingId is provided
    if (bookingId) {
      try {
        await updateBookingPaymentStatus(bookingId, {
          status: 'paid',
          transactionId: token,
          paidAt: new Date(),
        });
        console.log('[PayPal Return] Booking payment updated:', bookingId);
      } catch (error) {
        console.error('[PayPal Return] Failed to update booking:', error);
      }
    }

    // Redirect to success page
    const successUrl = bookingId 
      ? `/en/dashboard?payment=success&bookingId=${bookingId}`
      : `/en/payment-success?orderId=${token}`;
    
    return NextResponse.redirect(new URL(successUrl, request.url));

  } catch (error: any) {
    console.error('[PayPal Return] Error:', error);
    return NextResponse.redirect(
      new URL('/en/payment-error?reason=internal_error', request.url)
    );
  }
}
