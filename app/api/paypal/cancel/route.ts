export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

import { NextRequest, NextResponse } from 'next/server';

/**
 * PayPal cancel URL handler
 * Called when user cancels payment on PayPal
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const token = searchParams.get('token');
    const bookingId = searchParams.get('bookingId');

    console.log('[PayPal Cancel] User cancelled payment:', { token, bookingId });

    // Redirect back to the booking page or show cancellation message
    const cancelUrl = bookingId
      ? `/en/bike/${bookingId.split('-')[0]}?payment=cancelled`
      : '/en/payment-cancelled';

    return NextResponse.redirect(new URL(cancelUrl, request.url));

  } catch (error: any) {
    console.error('[PayPal Cancel] Error:', error);
    return NextResponse.redirect(new URL('/en', request.url));
  }
}
