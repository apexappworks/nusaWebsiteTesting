/**
 * PayPal Payouts API Integration
 * 
 * This module handles automated provider payouts via PayPal.
 * Features:
 * - Provider PayPal account connection
 * - Automated payouts on booking completion
 * - Payout status tracking
 * 
 * Environment Variables Required:
 * - PAYPAL_CLIENT_ID
 * - PAYPAL_CLIENT_SECRET
 * - NEXT_PUBLIC_PAYPAL_MODE (sandbox | live)
 */

import {
  PayPalPayeeInfo,
  ProviderPayoutSettings,
  PayoutTransaction,
  PayPalRegistrationLink,
  CreatePayoutRequest,
  PayoutResult,
} from '@/lib/types/payout';

// Configuration
const PAYPAL_PAYOUT_CONFIG = {
  sandboxUrl: 'https://api-m.sandbox.paypal.com',
  productionUrl: 'https://api-m.paypal.com',
  mode: (process.env.NEXT_PUBLIC_PAYPAL_MODE || 'sandbox') as 'sandbox' | 'live',
  clientId: process.env.PAYPAL_CLIENT_ID || '',
  clientSecret: process.env.PAYPAL_CLIENT_SECRET || '',
  // Platform commission rate
  platformCommission: 0.15, // 15%
  providerShare: 0.85, // 85%
};

/**
 * Get PayPal API base URL based on mode
 */
function getApiUrl(): string {
  return PAYPAL_PAYOUT_CONFIG.mode === 'sandbox'
    ? PAYPAL_PAYOUT_CONFIG.sandboxUrl
    : PAYPAL_PAYOUT_CONFIG.productionUrl;
}

/**
 * Get PayPal access token using client credentials
 */
async function getAccessToken(): Promise<string> {
  const auth = Buffer.from(
    `${PAYPAL_PAYOUT_CONFIG.clientId}:${PAYPAL_PAYOUT_CONFIG.clientSecret}`
  ).toString('base64');

  const response = await fetch(`${getApiUrl()}/v1/oauth2/token`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
      'Authorization': `Basic ${auth}`,
    },
    body: 'grant_type=client_credentials',
  });

  if (!response.ok) {
    const error = await response.text();
    console.error('[PayPal Payout] Failed to get access token:', error);
    throw new Error('Failed to authenticate with PayPal');
  }

  const data = await response.json();
  return data.access_token;
}

/**
 * Generate unique payout ID
 */
function generatePayoutId(): string {
  const timestamp = Date.now().toString(36);
  const random = Math.random().toString(36).substring(2, 8);
  return `POUT-${timestamp}-${random}`.toUpperCase();
}

/**
 * Create PayPal connection link for a provider
 * This generates a link where providers can confirm their PayPal email
 */
export async function createProviderRegistrationLink(
  providerId: string,
  providerEmail: string,
  providerName: string
): Promise<PayPalRegistrationLink> {
  console.log('[PayPal Payout] Creating registration for provider:', providerId);

  // For PayPal, providers just need to provide their PayPal email
  // We'll verify it's a valid PayPal account when processing the first payout
  const token = `paypal-reg-${providerId}-${Date.now()}`;
  
  // In a real implementation, you might want to verify the email is valid
  // For now, we'll trust the provider's input and verify on first payout
  
  return {
    registrationUrl: `#paypal-registration?token=${token}&email=${providerEmail}`,
    expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
    token,
  };
}

/**
 * Check if provider has connected PayPal account
 * Note: PayPal doesn't provide a direct API to check if an email is valid
 * We verify during payout processing
 */
export async function getProviderPayPalStatus(
  providerId: string,
  paypalEmail?: string
): Promise<PayPalPayeeInfo | null> {
  console.log('[PayPal Payout] Checking provider status:', providerId);

  // If we have an email stored, consider the account as "active"
  // Real verification happens during payout
  if (paypalEmail) {
    return {
      payeeId: providerId,
      email: paypalEmail,
      status: 'active',
      registeredAt: new Date(),
      verifiedAt: new Date(),
    };
  }

  return null;
}

/**
 * Process payout to provider via PayPal
 * Uses PayPal Payouts API
 * Automatically splits: 15% platform, 85% provider
 * 
 * IMPORTANT: PayPal Payouts requires sender account to have balance in the payout currency.
 * In sandbox mode, we use USD since sandbox accounts typically don't have EUR balance.
 * In production, ensure your PayPal business account has multi-currency enabled.
 */
export async function processProviderPayout(
  request: CreatePayoutRequest
): Promise<PayoutResult> {
  const payoutId = generatePayoutId();
  
  // Determine payout currency based on mode
  // Sandbox: Use USD (sandbox accounts typically only have USD)
  // Production: Use requested currency (EUR/USD)
  const isSandbox = PAYPAL_PAYOUT_CONFIG.mode === 'sandbox';
  const payoutCurrency = isSandbox ? 'USD' : request.currency;
  
  console.log('[PayPal Payout] Processing payout:', {
    payoutId,
    providerId: request.providerId,
    amount: request.amount,
    requestedCurrency: request.currency,
    payoutCurrency,
    mode: PAYPAL_PAYOUT_CONFIG.mode,
    paypalEmail: request.paypalEmail,
  });

  // Calculate split
  const platformFee = request.amount * PAYPAL_PAYOUT_CONFIG.platformCommission;
  const providerShare = request.amount * PAYPAL_PAYOUT_CONFIG.providerShare;
  
  // Convert amount if needed (EUR to USD for sandbox)
  let payoutAmount = providerShare;
  if (isSandbox && request.currency === 'EUR') {
    // Approximate conversion: 1 EUR ≈ 1.10 USD
    // In production, use a real currency conversion API
    payoutAmount = providerShare * 1.10;
    console.log('[PayPal Payout] Currency conversion:', {
      original: `€${providerShare.toFixed(2)}`,
      converted: `$${payoutAmount.toFixed(2)}`,
    });
  }

  if (!request.paypalEmail) {
    return {
      success: false,
      payoutId,
      error: 'Provider PayPal email not configured',
      status: 'failed',
    };
  }

  try {
    const accessToken = await getAccessToken();

    // PayPal Payouts API request
    const payoutPayload = {
      sender_batch_header: {
        sender_batch_id: payoutId,
        email_subject: 'You have received a payment from Nusa Travel',
        email_message: request.description || 'Thank you for your service!',
      },
      items: [
        {
          recipient_type: 'EMAIL',
          amount: {
            value: payoutAmount.toFixed(2),
            currency: payoutCurrency,
          },
          receiver: request.paypalEmail,
          note: `Payout for booking: ${request.bookingIds?.join(', ') || 'Service payment'}`,
          sender_item_id: `${payoutId}-001`,
        },
      ],
    };

    console.log('[PayPal Payout] Sending payout request:', {
      batchId: payoutId,
      amount: payoutAmount.toFixed(2),
      currency: payoutCurrency,
      receiver: request.paypalEmail,
    });

    const response = await fetch(`${getApiUrl()}/v1/payments/payouts`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${accessToken}`,
      },
      body: JSON.stringify(payoutPayload),
    });

    if (!response.ok) {
      const error = await response.json();
      console.error('[PayPal Payout] API error:', error);
      
      // Check for specific error types
      const errorMessage = error.details?.[0]?.issue || 
                          error.message || 
                          'Payout failed';
      
      return {
        success: false,
        payoutId,
        error: errorMessage,
        status: 'failed',
      };
    }

    const data = await response.json();
    
    console.log('[PayPal Payout] Payout created:', {
      batchId: data.batch_header?.payout_batch_id,
      status: data.batch_header?.batch_status,
    });

    return {
      success: true,
      payoutId,
      paypalPaymentId: data.batch_header?.payout_batch_id,
      status: data.batch_header?.batch_status === 'SUCCESS' ? 'completed' : 'processing',
    };
  } catch (error: any) {
    console.error('[PayPal Payout] Processing error:', error);
    return {
      success: false,
      payoutId,
      error: error.message || 'Failed to process payout',
      status: 'failed',
    };
  }
}

/**
 * Get payout status from PayPal
 */
export async function getPayoutStatus(
  payoutBatchId: string
): Promise<PayoutTransaction['status']> {
  try {
    const accessToken = await getAccessToken();

    const response = await fetch(
      `${getApiUrl()}/v1/payments/payouts/${payoutBatchId}`,
      {
        headers: {
          'Authorization': `Bearer ${accessToken}`,
        },
      }
    );

    if (!response.ok) {
      console.error('[PayPal Payout] Status check failed:', response.status);
      return 'failed';
    }

    const data = await response.json();
    const batchStatus = data.batch_header?.batch_status;
    
    console.log('[PayPal Payout] Batch status:', batchStatus);

    switch (batchStatus) {
      case 'PENDING':
        return 'pending';
      case 'PROCESSING':
        return 'processing';
      case 'SUCCESS':
        return 'completed';
      case 'DENIED':
      case 'CANCELED':
        return 'cancelled';
      default:
        return 'failed';
    }
  } catch (error) {
    console.error('[PayPal Payout] Status check error:', error);
    return 'failed';
  }
}

/**
 * Get individual payout item status
 */
export async function getPayoutItemStatus(
  payoutItemId: string
): Promise<{ status: string; transactionId?: string; error?: string }> {
  try {
    const accessToken = await getAccessToken();

    const response = await fetch(
      `${getApiUrl()}/v1/payments/payouts-item/${payoutItemId}`,
      {
        headers: {
          'Authorization': `Bearer ${accessToken}`,
        },
      }
    );

    if (!response.ok) {
      return { status: 'failed', error: 'Failed to fetch payout item status' };
    }

    const data = await response.json();
    
    return {
      status: data.transaction_status,
      transactionId: data.payout_item_id,
      error: data.errors?.message,
    };
  } catch (error: any) {
    return { status: 'failed', error: error.message };
  }
}

/**
 * Calculate payout amounts from booking total
 */
export function calculatePayoutSplit(bookingTotal: number): {
  platformFee: number;
  providerShare: number;
} {
  return {
    platformFee: bookingTotal * PAYPAL_PAYOUT_CONFIG.platformCommission,
    providerShare: bookingTotal * PAYPAL_PAYOUT_CONFIG.providerShare,
  };
}

/**
 * Check if payout system is in sandbox mode
 */
export function isPayoutSandboxMode(): boolean {
  return PAYPAL_PAYOUT_CONFIG.mode === 'sandbox';
}

/**
 * Verify a PayPal email is valid (basic validation)
 */
export function validatePayPalEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}
