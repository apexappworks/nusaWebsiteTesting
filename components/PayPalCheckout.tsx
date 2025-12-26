'use client';

import { useState } from 'react';
import { X, CreditCard, Lock, AlertCircle, CheckCircle, Loader2 } from 'lucide-react';

interface PayPalCheckoutProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (transactionId: string) => void;
  onError: (error: string) => void;
  sessionId: string;
  checkoutUrl: string;
  amount: number;
  currency: string;
  bookingDetails: {
    bikeName: string;
    days: number;
    pickupDate: string;
    returnDate: string;
  };
}

export default function PayPalCheckout({
  isOpen,
  onClose,
  onSuccess,
  onError,
  sessionId,
  checkoutUrl,
  amount,
  currency,
  bookingDetails,
}: PayPalCheckoutProps) {
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState('');
  const [paymentSuccess, setPaymentSuccess] = useState(false);

  // In sandbox mode based on environment
  const isSandboxMode = process.env.NEXT_PUBLIC_PAYPAL_MODE === 'sandbox';

  const formatCurrency = (value: number, curr: string) => {
    if (curr === 'EUR') return `€${value.toFixed(2)}`;
    if (curr === 'IDR') return `Rp ${value.toLocaleString()}`;
    return `$${value.toFixed(2)}`;
  };

  const handlePayWithPayPal = () => {
    setIsProcessing(true);
    setError('');

    // Open PayPal checkout in a new window
    const paypalWindow = window.open(checkoutUrl, '_blank', 'width=500,height=600');

    // Poll to check if the window is closed
    const checkWindowClosed = setInterval(() => {
      if (paypalWindow && paypalWindow.closed) {
        clearInterval(checkWindowClosed);
        setIsProcessing(false);
        // IMPORTANT: Do NOT mark as successful when window closes!
        // Payment must be verified via return URL callback
        setError('Payment window was closed. Please complete the payment to confirm your booking.');
      }
    }, 500);

    // Timeout after 10 minutes
    setTimeout(() => {
      clearInterval(checkWindowClosed);
      if (isProcessing) {
        setIsProcessing(false);
        setError('Payment timed out. Please try again.');
      }
    }, 600000);
  };

  const handleSimulatePayment = async () => {
    // For sandbox testing only, simulate a successful payment
    if (!isSandboxMode) return; // Disable in production
    setIsProcessing(true);
    setError('');

    try {
      // Simulate payment processing delay
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      setPaymentSuccess(true);
      setTimeout(() => {
        onSuccess(sessionId);
      }, 1500);
    } catch (err: any) {
      setError(err.message || 'Payment simulation failed');
      onError(err.message);
    } finally {
      setIsProcessing(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-[100] p-4">
      <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-blue-600 rounded-xl flex items-center justify-center">
              <CreditCard className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">PayPal Checkout</h2>
              {isSandboxMode && (
                <span className="text-xs bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400 px-2 py-0.5 rounded-full">
                  SANDBOX MODE
                </span>
              )}
            </div>
          </div>
          <button
            onClick={onClose}
            disabled={isProcessing}
            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors disabled:opacity-50"
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        {paymentSuccess ? (
          /* Success State */
          <div className="p-8 text-center">
            <div className="w-20 h-20 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle className="w-10 h-10 text-green-600" />
            </div>
            <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Payment Successful!</h3>
            <p className="text-gray-600 dark:text-gray-400">Your booking is being confirmed...</p>
          </div>
        ) : (
          <>
            {/* Order Summary */}
            <div className="p-6 bg-gray-50 dark:bg-gray-800/50 border-b border-gray-200 dark:border-gray-700">
              <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-3">Order Summary</h3>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600 dark:text-gray-300">{bookingDetails.bikeName}</span>
                  <span className="text-gray-900 dark:text-white font-medium">{bookingDetails.days} days</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600 dark:text-gray-300">Pickup</span>
                  <span className="text-gray-900 dark:text-white">{bookingDetails.pickupDate}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600 dark:text-gray-300">Return</span>
                  <span className="text-gray-900 dark:text-white">{bookingDetails.returnDate}</span>
                </div>
                <div className="pt-3 mt-3 border-t border-gray-200 dark:border-gray-700">
                  <div className="flex justify-between">
                    <span className="text-lg font-semibold text-gray-900 dark:text-white">Total</span>
                    <span className="text-lg font-bold text-blue-600">{formatCurrency(amount, currency)}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Sandbox Mode Notice */}
            {isSandboxMode && (
              <div className="mx-6 mt-4 p-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
                <p className="text-xs text-blue-700 dark:text-blue-300">
                  <strong>Sandbox Mode:</strong> This is a test environment. No real money will be charged.
                </p>
              </div>
            )}

            {/* Payment Section */}
            <div className="p-6 space-y-4">
              {error && (
                <div className="p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg flex items-start gap-2">
                  <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                  <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
                </div>
              )}

              {/* PayPal Info */}
              <div className="text-center py-4">
                <div className="w-24 h-24 mx-auto mb-4 bg-gradient-to-br from-blue-500 to-blue-700 rounded-full flex items-center justify-center">
                  <span className="text-white text-2xl font-bold">PayPal</span>
                </div>
                <p className="text-gray-600 dark:text-gray-400 text-sm">
                  Click below to complete your payment securely with PayPal
                </p>
              </div>

              {/* Pay Button */}
              <button
                onClick={handlePayWithPayPal}
                disabled={isProcessing}
                className="w-full py-4 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white font-semibold rounded-lg shadow-lg hover:shadow-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {isProcessing ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    {isSandboxMode ? 'Processing Payment...' : 'Redirecting to PayPal...'}
                  </>
                ) : (
                  <>
                    <Lock className="w-5 h-5" />
                    {isSandboxMode ? 'Pay with PayPal (Test Mode)' : `Pay with PayPal - ${formatCurrency(amount, currency)}`}
                  </>
                )}
              </button>

              {/* Sandbox test payment option */}
              {isSandboxMode && (
                <button
                  onClick={handleSimulatePayment}
                  disabled={isProcessing}
                  className="w-full py-3 bg-gray-100 hover:bg-gray-200 dark:bg-gray-800 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300 font-medium rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Simulate Payment (Testing Only)
                </button>
              )}

              <div className="flex items-center justify-center gap-2 text-xs text-gray-500 dark:text-gray-400">
                <Lock className="w-3 h-3" />
                <span>Secured by PayPal</span>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
