/**
 * Payout Types for Provider Payment System
 * Updated to support PayPal as primary payment gateway
 */

export interface PayPalPayeeInfo {
  payeeId: string;           // Provider ID
  email: string;             // PayPal email
  status: 'pending' | 'active' | 'suspended';
  registeredAt: Date;
  verifiedAt?: Date;
}


export interface ProviderPayoutSettings {
  providerId: string;
  payoutMethod: 'paypal' | 'bank_transfer' | 'none';
  paypal?: PayPalPayeeInfo;
  bankAccount?: {
    bankName: string;
    accountNumber: string;
    accountHolderName: string;
    swiftCode?: string;
    iban?: string;
    country: string;
  };
  autoPayoutEnabled: boolean;
  minimumPayoutAmount: number; // Minimum amount to trigger payout (EUR)
  payoutFrequency: 'immediate' | 'daily' | 'weekly' | 'monthly';
  createdAt: Date;
  updatedAt: Date;
}

export interface PayoutTransaction {
  id: string;
  providerId: string;
  bookingId?: string;        // If payout is for specific booking
  amount: number;            // Amount in EUR
  currency: 'EUR' | 'USD';
  platformFee: number;       // 15% commission
  providerShare: number;     // 85% to provider
  status: 'pending' | 'processing' | 'completed' | 'failed' | 'cancelled';
  payoutMethod: 'paypal' | 'bank_transfer';
  paypalPaymentId?: string;
  failureReason?: string;
  createdAt: Date;
  processedAt?: Date;
  completedAt?: Date;
}

export interface PayoutSummary {
  providerId: string;
  totalEarnings: number;
  totalPaidOut: number;
  pendingPayout: number;
  availableForPayout: number;
  lastPayoutDate?: Date;
  lastPayoutAmount?: number;
}

export interface PayPalRegistrationLink {
  registrationUrl: string;
  expiresAt: Date;
  token: string;
}


export interface CreatePayoutRequest {
  providerId: string;
  amount: number;
  currency: 'EUR' | 'USD';
  description: string;
  bookingIds?: string[];
  paypalEmail?: string;  // Provider's PayPal email for payout
}

export interface PayoutResult {
  success: boolean;
  payoutId?: string;
  paypalPaymentId?: string;
  error?: string;
  status?: PayoutTransaction['status'];
}
