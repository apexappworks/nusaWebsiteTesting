/**
 * PayPal Payment Integration
 * 
 * This module provides PayPal checkout integration for customer payments.
 * Uses PayPal REST API v2 for Orders.
 * 
 * Environment Variables Required:
 * - PAYPAL_CLIENT_ID
 * - PAYPAL_CLIENT_SECRET
 * - NEXT_PUBLIC_PAYPAL_MODE (sandbox | live)
 */

// Configuration - read at runtime to ensure env vars are loaded
function getConfig() {
  return {
    sandboxUrl: 'https://api-m.sandbox.paypal.com',
    productionUrl: 'https://api-m.paypal.com',
    mode: (process.env.NEXT_PUBLIC_PAYPAL_MODE || 'sandbox') as 'sandbox' | 'live',
    clientId: process.env.PAYPAL_CLIENT_ID || '',
    clientSecret: process.env.PAYPAL_CLIENT_SECRET || '',
  };
}

export interface PayPalPaymentRequest {
  amount: number;
  currency: 'EUR' | 'USD' | 'IDR';
  description: string;
  bookingId: string;
  customerEmail?: string;
  customerName?: string;
  returnUrl: string;
  cancelUrl: string;
}

export interface PayPalPaymentResponse {
  success: boolean;
  transactionId: string;
  status: 'pending' | 'completed' | 'failed' | 'cancelled';
  redirectUrl?: string;
  error?: string;
}

export interface PayPalCheckoutSession {
  sessionId: string;
  checkoutUrl: string;
  expiresAt: Date;
  amount: number;
  currency: string;
  status: 'created' | 'processing' | 'completed' | 'failed';
}

/**
 * Get PayPal API base URL based on mode
 */
function getApiUrl(): string {
  const config = getConfig();
  return config.mode === 'sandbox'
    ? config.sandboxUrl
    : config.productionUrl;
}

/**
 * Get PayPal access token using client credentials
 */
async function getAccessToken(): Promise<string> {
  const config = getConfig();
  
  // Debug logging
  console.log('[PayPal] Config check:', {
    hasClientId: !!config.clientId,
    clientIdLength: config.clientId?.length || 0,
    clientIdPrefix: config.clientId?.substring(0, 10) || 'MISSING',
    hasClientSecret: !!config.clientSecret,
    clientSecretLength: config.clientSecret?.length || 0,
    mode: config.mode,
    apiUrl: getApiUrl(),
  });

  if (!config.clientId || !config.clientSecret) {
    console.error('[PayPal] MISSING CREDENTIALS - clientId:', config.clientId ? 'SET' : 'EMPTY', 'clientSecret:', config.clientSecret ? 'SET' : 'EMPTY');
    throw new Error('PayPal credentials are not configured');
  }

  const auth = Buffer.from(
    `${config.clientId}:${config.clientSecret}`
  ).toString('base64');

  console.log('[PayPal] Requesting access token from:', `${getApiUrl()}/v1/oauth2/token`);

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
    console.error('[PayPal] Failed to get access token:', error);
    throw new Error('Failed to authenticate with PayPal');
  }

  const data = await response.json();
  return data.access_token;
}

/**
 * Generate a unique transaction ID
 */
function generateTransactionId(): string {
  const timestamp = Date.now().toString(36);
  const randomPart = Math.random().toString(36).substring(2, 10);
  return `PP-${timestamp}-${randomPart}`.toUpperCase();
}

/**
 * Create a PayPal checkout order
 */
export async function createPayPalCheckout(
  request: PayPalPaymentRequest
): Promise<PayPalCheckoutSession> {
  const transactionId = generateTransactionId();

  console.log('[PayPal] Creating checkout order:', {
    amount: request.amount,
    currency: request.currency,
    bookingId: request.bookingId,
    mode: getConfig().mode,
  });

  try {
    const accessToken = await getAccessToken();

    const orderPayload = {
      intent: 'CAPTURE',
      purchase_units: [
        {
          reference_id: request.bookingId,
          custom_id: transactionId,
          description: request.description,
          amount: {
            currency_code: request.currency,
            value: request.amount.toFixed(2),
          },
        },
      ],
      payment_source: {
        paypal: {
          experience_context: {
            payment_method_preference: 'IMMEDIATE_PAYMENT_REQUIRED',
            brand_name: 'Nusa Travel',
            locale: 'en-US',
            landing_page: 'LOGIN',
            shipping_preference: 'NO_SHIPPING',
            user_action: 'PAY_NOW',
            return_url: request.returnUrl,
            cancel_url: request.cancelUrl,
          },
        },
      },
    };

    const response = await fetch(`${getApiUrl()}/v2/checkout/orders`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${accessToken}`,
        'PayPal-Request-Id': transactionId,
      },
      body: JSON.stringify(orderPayload),
    });

    if (!response.ok) {
      const error = await response.json();
      console.error('[PayPal] Order creation failed:', error);
      throw new Error(error.message || 'Failed to create PayPal order');
    }

    const data = await response.json();
    
    // Find the approval URL
    const approvalLink = data.links?.find(
      (link: any) => link.rel === 'payer-action' || link.rel === 'approve'
    );

    if (!approvalLink) {
      throw new Error('No approval URL returned from PayPal');
    }

    console.log('[PayPal] Order created successfully:', data.id);

    return {
      sessionId: data.id,
      checkoutUrl: approvalLink.href,
      expiresAt: new Date(Date.now() + 3 * 60 * 60 * 1000), // 3 hours
      amount: request.amount,
      currency: request.currency,
      status: 'created',
    };
  } catch (error: any) {
    console.error('[PayPal] Checkout error:', error);
    throw new Error(`Failed to create PayPal checkout: ${error.message}`);
  }
}

/**
 * Capture a PayPal payment after approval
 */
export async function capturePayPalPayment(
  orderId: string
): Promise<PayPalPaymentResponse> {
  console.log('[PayPal] Capturing payment for order:', orderId);

  try {
    const accessToken = await getAccessToken();

    const response = await fetch(
      `${getApiUrl()}/v2/checkout/orders/${orderId}/capture`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${accessToken}`,
        },
      }
    );

    if (!response.ok) {
      const error = await response.json();
      console.error('[PayPal] Capture failed:', error);
      return {
        success: false,
        transactionId: orderId,
        status: 'failed',
        error: error.message || 'Payment capture failed',
      };
    }

    const data = await response.json();
    const captureStatus = data.status;

    console.log('[PayPal] Payment captured:', {
      orderId,
      status: captureStatus,
    });

    return {
      success: captureStatus === 'COMPLETED',
      transactionId: orderId,
      status: captureStatus === 'COMPLETED' ? 'completed' : 'pending',
    };
  } catch (error: any) {
    console.error('[PayPal] Capture error:', error);
    return {
      success: false,
      transactionId: orderId,
      status: 'failed',
      error: error.message || 'Failed to capture payment',
    };
  }
}

/**
 * Verify payment status
 */
export async function verifyPaymentStatus(
  orderId: string
): Promise<PayPalPaymentResponse> {
  console.log('[PayPal] Verifying payment status:', orderId);

  try {
    const accessToken = await getAccessToken();

    const response = await fetch(
      `${getApiUrl()}/v2/checkout/orders/${orderId}`,
      {
        headers: {
          'Authorization': `Bearer ${accessToken}`,
        },
      }
    );

    if (!response.ok) {
      throw new Error(`Status check failed: ${response.status}`);
    }

    const data = await response.json();

    const statusMap: Record<string, PayPalPaymentResponse['status']> = {
      'COMPLETED': 'completed',
      'APPROVED': 'pending',
      'CREATED': 'pending',
      'SAVED': 'pending',
      'VOIDED': 'cancelled',
      'PAYER_ACTION_REQUIRED': 'pending',
    };

    return {
      success: data.status === 'COMPLETED',
      transactionId: orderId,
      status: statusMap[data.status] || 'failed',
    };
  } catch (error: any) {
    console.error('[PayPal] Status verification error:', error);
    return {
      success: false,
      transactionId: orderId,
      status: 'failed',
      error: error.message,
    };
  }
}

/**
 * Check if PayPal is in sandbox mode
 */
export function isPayPalSandboxMode(): boolean {
  return getConfig().mode === 'sandbox';
}

/**
 * Get PayPal client ID for frontend SDK
 */
export function getPayPalClientId(): string {
  return getConfig().clientId;
}
