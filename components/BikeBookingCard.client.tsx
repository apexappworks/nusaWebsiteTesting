'use client';

import { useState } from 'react';
import { Calendar, Check, AlertTriangle } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useRouter, usePathname } from 'next/navigation';
import { Link } from '@/lib/i18n/routing';
import { useCurrency } from '@/lib/CurrencyProvider';
import { formatCurrency, eurToIdr } from '@/lib/currency';
import { useAuth } from '@/lib/firebase/AuthProvider';
import { submitBooking } from '@/lib/firestore/bookings';
import { Bike } from '@/lib/types';
import PayPalCheckout from '@/components/PayPalCheckout';
import { createPayPalCheckoutSession } from '@/app/actions/payouts';

interface BikeBookingCardProps {
  bike: Bike;
  dailyPriceEUR: number;
}

export default function BikeBookingCard({ bike, dailyPriceEUR }: BikeBookingCardProps) {
  const t = useTranslations('rental');
  const tBooking = useTranslations('booking');
  const { currency } = useCurrency();
  const { user } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  
  // Extract locale from pathname to avoid SSR issues on Firebase
  const locale = pathname.split('/')[1] || 'en';
  
  // Handle both nested and flat data structures
  const deliveryOptions = bike.delivery || {
    freeDelivery: (bike as any).freeDelivery || false,
    paidDelivery: (bike as any).paidDelivery || false,
    deliveryFee: (bike as any).deliveryFeeEUR || (bike as any).deliveryFee,
  };
  
  const pickupOptions = bike.pickup || {
    freePickup: (bike as any).freePickup || false,
    paidPickup: (bike as any).paidPickup || false,
    pickupFee: (bike as any).pickupFeeEUR || (bike as any).pickupFee,
  };
  
  const bikeLocations = bike.locations || ((bike as any).pickupLocations?.map((name: string) => ({ name, lat: 0, lng: 0 })) || []);
  const [pickupDate, setPickupDate] = useState('');
  const [returnDate, setReturnDate] = useState('');
  const [pickupError, setPickupError] = useState('');
  const [returnError, setReturnError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [bookingError, setBookingError] = useState('');
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [selectedPickupLocation, setSelectedPickupLocation] = useState('default');
  const [selectedDropoffLocation, setSelectedDropoffLocation] = useState('default');
  const [includeDelivery, setIncludeDelivery] = useState(false);
  const [includePickup, setIncludePickup] = useState(false);
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [paymentSessionId, setPaymentSessionId] = useState('');
  const [paymentCheckoutUrl, setPaymentCheckoutUrl] = useState('');

  const validateDates = () => {
    let isValid = true;
    setPickupError('');
    setReturnError('');

    if (!pickupDate) {
      setPickupError(t('pickupRequired'));
      isValid = false;
    }

    if (!returnDate) {
      setReturnError(t('returnRequired'));
      isValid = false;
    }

    if (pickupDate && returnDate) {
      const pickup = new Date(pickupDate);
      const returnD = new Date(returnDate);
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      if (pickup < today) {
        setPickupError(t('pickupPast'));
        isValid = false;
      }

      if (returnD <= pickup) {
        setReturnError(t('returnBeforePickup'));
        isValid = false;
      }
    }

    return isValid;
  };

  const calculateTotal = () => {
    if (!pickupDate || !returnDate) return 0;
    const pickup = new Date(pickupDate);
    const returnD = new Date(returnDate);
    const days = Math.max(1, Math.ceil((returnD.getTime() - pickup.getTime()) / (1000 * 60 * 60 * 24)));
    let total = days * dailyPriceEUR;
    
    // Add delivery fee if selected
    if (includeDelivery && deliveryOptions.paidDelivery && deliveryOptions.deliveryFee) {
      total += deliveryOptions.deliveryFee;
    }
    
    // Add pickup fee if selected
    if (includePickup && pickupOptions.paidPickup && pickupOptions.pickupFee) {
      total += pickupOptions.pickupFee;
    }
    
    return total;
  };

  const handleSubmit = () => {
    if (!validateDates()) return;

    // Check Terms & Conditions agreement
    if (!agreedToTerms) {
      setBookingError('You must agree to the Terms and Conditions before booking');
      return;
    }

    // Check authentication
    if (!user) {
      router.push(`/${locale}/login?redirect=${pathname}`);
      return;
    }

    // Clear any previous errors
    setBookingError('');

    // Show confirmation dialog
    setShowConfirmDialog(true);
  };

  const handleConfirmBooking = async () => {
    if (!user) {
      setBookingError('Please sign in to continue');
      setShowConfirmDialog(false);
      return;
    }

    setIsSubmitting(true);
    setBookingError('');

    try {
      console.log('[BikeBookingCard] Creating PayPal checkout session...');
      
      // Generate booking ID
      const bookingId = `${bike.id}-${Date.now()}`;
      
      // Create PayPal checkout session via server action
      // IMPORTANT: returnUrl and cancelUrl must point to API routes that verify payment
      const result = await createPayPalCheckoutSession({
        amount: totalEUR,
        currency: 'EUR',
        description: `Bike rental: ${bike.title} for ${days} days`,
        bookingId,
        customerEmail: user.email || undefined,
        customerName: user.displayName || undefined,
        returnUrl: `${window.location.origin}/api/paypal/return?bookingId=${bookingId}`,
        cancelUrl: `${window.location.origin}/api/paypal/cancel?bookingId=${bookingId}`,
      });

      if (!result.success || !result.session) {
        throw new Error(result.error || 'Failed to create checkout session');
      }

      console.log('[BikeBookingCard] Checkout session created:', result.session.sessionId);
      
      // Store session ID and checkout URL, then open payment modal
      setPaymentSessionId(result.session.sessionId);
      setPaymentCheckoutUrl(result.session.checkoutUrl);
      setShowConfirmDialog(false);
      setIsSubmitting(false);
      setShowPaymentModal(true);
      
    } catch (error: any) {
      console.error('[BikeBookingCard] Checkout error:', error);
      setShowConfirmDialog(false);
      setIsSubmitting(false);
      setBookingError(error.message || 'Failed to initialize payment. Please try again.');
    }
  };

  const handlePaymentSuccess = async (transactionId: string) => {
    setShowPaymentModal(false);
    setIsSubmitting(true);

    try {
      console.log('[BikeBookingCard] Payment successful, creating booking...', transactionId);
      
      // Convert dates to Date objects
      const pickUpDateObj = new Date(pickupDate);
      const returnDateObj = new Date(returnDate);

      // Submit booking to RTDB with payment info
      const bookingData = await submitBooking({
        bike,
        pickUpDate: pickUpDateObj,
        returnDate: returnDateObj,
        currency: currency as 'EUR' | 'IDR',
        userId: user!.uid,
        selectedPickupLocation: selectedPickupLocation !== 'default' ? selectedPickupLocation : undefined,
        selectedDropoffLocation: selectedDropoffLocation !== 'default' ? selectedDropoffLocation : undefined,
        deliveryFee: includeDelivery && deliveryOptions.paidDelivery ? deliveryOptions.deliveryFee : undefined,
        pickupFee: includePickup && pickupOptions.paidPickup ? pickupOptions.pickupFee : undefined,
        paymentTransactionId: transactionId,
        paymentStatus: 'paid',
        paymentMethod: 'paypal',
      });

      console.log('[BikeBookingCard] Booking created successfully:', bookingData);
      
      setIsSubmitting(false);
      setShowSuccess(true);
      
      // Reset form fields
      setAgreedToTerms(false);
      setPickupDate('');
      setReturnDate('');

      // Redirect to dashboard after showing success message
      setTimeout(() => {
        router.push(`/${locale}/dashboard`);
      }, 3000);
    } catch (error: any) {
      console.error('[BikeBookingCard] Booking error after payment:', error);
      setIsSubmitting(false);
      setBookingError('Payment was successful but booking failed. Please contact support with transaction ID: ' + transactionId);
    }
  };

  const handlePaymentError = (error: string) => {
    console.error('[BikeBookingCard] Payment error:', error);
    setShowPaymentModal(false);
    setBookingError(error);
  };

  const handlePaymentClose = () => {
    setShowPaymentModal(false);
  };

  const totalEUR = calculateTotal();
  const days = pickupDate && returnDate ? Math.ceil((new Date(returnDate).getTime() - new Date(pickupDate).getTime()) / (1000 * 60 * 60 * 24)) : 0;
  const displayPrice = currency === 'EUR' ? dailyPriceEUR : eurToIdr(dailyPriceEUR);
  const displayTotal = currency === 'EUR' ? totalEUR : eurToIdr(totalEUR);

  return (
    <div className="rounded-2xl border border-border bg-card p-4 sm:p-6 shadow-lg">
      <div className="mb-4 sm:mb-6">
        <div className="text-2xl sm:text-3xl font-bold text-text">
          {formatCurrency(displayPrice, currency)}
          <span className="text-sm sm:text-base font-normal text-muted"> / {t('day')}</span>
        </div>
      </div>

      <div className="space-y-4">
        <div>
          <label htmlFor="pickup-date" className="mb-2 block text-sm font-medium text-text">
            {t('pickupDate')}
          </label>
          <div className="relative">
            <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 text-muted pointer-events-none" size={20} />
            <input
              id="pickup-date"
              type="date"
              value={pickupDate}
              onChange={(e) => {
                setPickupDate(e.target.value);
                setPickupError('');
              }}
              min={new Date().toISOString().split('T')[0]}
              lang="en"
              aria-invalid={!!pickupError}
              aria-describedby={pickupError ? 'pickup-error' : undefined}
              className={`w-full rounded-lg border py-3 pl-10 pr-4 text-text bg-surface focus:outline-none focus:ring-2 focus:ring-ocean ${
                pickupError ? 'border-red-500' : 'border-border'
              }`}
            />
          </div>
          {pickupError && (
            <p id="pickup-error" className="mt-1 text-sm text-red-500" role="alert">
              {pickupError}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="return-date" className="mb-2 block text-sm font-medium text-text">
            {t('returnDate')}
          </label>
          <div className="relative">
            <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 text-muted pointer-events-none" size={20} />
            <input
              id="return-date"
              type="date"
              value={returnDate}
              onChange={(e) => {
                setReturnDate(e.target.value);
                setReturnError('');
              }}
              min={pickupDate || new Date().toISOString().split('T')[0]}
              lang="en"
              aria-invalid={!!returnError}
              aria-describedby={returnError ? 'return-error' : undefined}
              className={`w-full rounded-lg border py-3 pl-10 pr-4 text-text bg-surface focus:outline-none focus:ring-2 focus:ring-ocean ${
                returnError ? 'border-red-500' : 'border-border'
              }`}
            />
          </div>
          {returnError && (
            <p id="return-error" className="mt-1 text-sm text-red-500" role="alert">
              {returnError}
            </p>
          )}
        </div>

        {/* Location Selection */}
        {bikeLocations && bikeLocations.length > 0 && (
          <>
            <div>
              <label htmlFor="pickup-location" className="mb-2 block text-sm font-medium text-text">
                Pickup Location
              </label>
              <select
                id="pickup-location"
                value={selectedPickupLocation}
                onChange={(e) => setSelectedPickupLocation(e.target.value)}
                className="w-full rounded-lg border border-border py-3 px-4 text-text bg-surface focus:outline-none focus:ring-2 focus:ring-ocean"
              >
                <option value="default">{(bike as any).location?.area || (bike as any).area || (bike as any).location?.address || 'Default'}</option>
                {bikeLocations.map((loc: any, idx: number) => (
                  <option key={idx} value={loc.name}>{loc.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="dropoff-location" className="mb-2 block text-sm font-medium text-text">
                Drop-off Location
              </label>
              <select
                id="dropoff-location"
                value={selectedDropoffLocation}
                onChange={(e) => setSelectedDropoffLocation(e.target.value)}
                className="w-full rounded-lg border border-border py-3 px-4 text-text bg-surface focus:outline-none focus:ring-2 focus:ring-ocean"
              >
                <option value="default">{(bike as any).location?.area || (bike as any).area || (bike as any).location?.address || 'Default'}</option>
                {bikeLocations.map((loc: any, idx: number) => (
                  <option key={idx} value={loc.name}>{loc.name}</option>
                ))}
              </select>
            </div>
          </>
        )}

        {/* Delivery Option */}
        {(deliveryOptions.freeDelivery || deliveryOptions.paidDelivery) && (
          <div className="space-y-2">
            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={includeDelivery}
                onChange={(e) => setIncludeDelivery(e.target.checked)}
                className="w-4 h-4 text-ocean bg-surface border-border rounded focus:ring-ocean focus:ring-2"
              />
              <span className="text-sm font-medium text-text">
                {deliveryOptions.freeDelivery ? 'Include Free Delivery' : `Include Delivery (+€${deliveryOptions.deliveryFee})`}
              </span>
            </label>
          </div>
        )}

        {/* Pickup Option */}
        {(pickupOptions.freePickup || pickupOptions.paidPickup) && (
          <div className="space-y-2">
            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={includePickup}
                onChange={(e) => setIncludePickup(e.target.checked)}
                className="w-4 h-4 text-ocean bg-surface border-border rounded focus:ring-ocean focus:ring-2"
              />
              <span className="text-sm font-medium text-text">
                {pickupOptions.freePickup ? 'Include Free Pickup' : `Include Pickup (+€${pickupOptions.pickupFee})`}
              </span>
            </label>
          </div>
        )}

        {totalEUR > 0 && days > 0 && (
          <div className="rounded-lg bg-surface border border-border p-4">
            <div className="flex justify-between text-sm text-muted mb-2">
              <span>{t('duration')}</span>
              <span>
                {days} {days === 1 ? t('day') : t('days')}
              </span>
            </div>
            {includeDelivery && deliveryOptions.deliveryFee && (
              <div className="flex justify-between text-sm text-muted">
                <span>Delivery Fee</span>
                <span>+€{deliveryOptions.deliveryFee}</span>
              </div>
            )}
            {includePickup && pickupOptions.pickupFee && (
              <div className="flex justify-between text-sm text-muted">
                <span>Pickup Fee</span>
                <span>+€{pickupOptions.pickupFee}</span>
              </div>
            )}
            <div className="flex justify-between text-xl font-bold text-text mb-2 pt-2 border-t border-border">
              <span>{t('total')}</span>
              <span>{formatCurrency(displayTotal, currency)}</span>
            </div>
          </div>
        )}

        {bookingError && (
          <div className="p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
            <p className="text-sm text-red-600 dark:text-red-400">{bookingError}</p>
          </div>
        )}

        {/* Payment Security Message */}
        <div className="flex items-center gap-3 p-4 bg-green-50 dark:bg-green-900/10 border border-green-200 dark:border-green-800 rounded-lg">
          <div className="w-8 h-8 bg-green-100 dark:bg-green-900/20 rounded-full flex items-center justify-center flex-shrink-0">
            <Check className="w-5 h-5 text-green-600" />
          </div>
          <div>
            <p className="text-sm font-semibold text-green-800 dark:text-green-200">100% Secure and Verified Payment</p>
            <p className="text-xs text-green-600 dark:text-green-300">Your payment information is protected with enterprise-grade security</p>
          </div>
        </div>

        {/* Terms and Conditions Checkbox */}
        <div className="flex items-start gap-3 p-4 bg-yellow-50 dark:bg-yellow-900/10 border border-yellow-200 dark:border-yellow-800 rounded-lg">
          <input
            type="checkbox"
            id="terms-checkbox"
            checked={agreedToTerms}
            onChange={(e) => setAgreedToTerms(e.target.checked)}
            className="mt-1 w-4 h-4 accent-ocean bg-surface border-gray-300 rounded focus:ring-2 focus:ring-ocean cursor-pointer"
          />
          <label htmlFor="terms-checkbox" className="text-sm text-muted cursor-pointer">
            {tBooking('agreePrefix')}{' '}
            <Link
              href="/terms-and-conditions"
              target="_blank"
              className="text-ocean hover:text-turquoise underline font-semibold"
              onClick={(e) => e.stopPropagation()}
            >
              {tBooking('rentalAgreement')}
            </Link>
            {' '}{tBooking('and')}{' '}
            <Link
              href="/cancellation-policy"
              target="_blank"
              className="text-ocean hover:text-turquoise underline font-semibold"
              onClick={(e) => e.stopPropagation()}
            >
              {tBooking('cancellationPolicy')}
            </Link>
            {' '}{tBooking('agreeSuffix')}
          </label>
        </div>

        <button
          onClick={handleSubmit}
          disabled={!pickupDate || !returnDate || !agreedToTerms || isSubmitting}
          aria-busy={isSubmitting}
          className="w-full rounded-lg bg-gradient-nusa py-3 font-semibold text-white shadow-md hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ocean focus-visible:ring-offset-2 focus-visible:ring-offset-card"
        >
          {isSubmitting ? t('processing') : t('bookNow')}
        </button>
      </div>

      {/* Confirmation Dialog */}
      {showConfirmDialog && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-card border border-border rounded-2xl shadow-2xl max-w-md w-full p-6">
            <div className="flex items-start gap-4 mb-4">
              <div className="w-12 h-12 bg-ocean/10 rounded-full flex items-center justify-center flex-shrink-0">
                <AlertTriangle className="text-ocean" size={24} />
              </div>
              <div>
                <h3 className="text-xl font-bold text-text mb-2">{tBooking('confirmTitle')}</h3>
                <p className="text-muted text-sm">
                  {tBooking('confirmMessage', { bikeName: bike.title, days })}
                </p>
              </div>
            </div>
            
            <div className="bg-surface rounded-lg p-4 mb-6">
              <div className="flex justify-between text-sm mb-2">
                <span className="text-muted">{tBooking('pickupDate')}:</span>
                <span className="text-text font-medium">{new Date(pickupDate).toLocaleDateString()}</span>
              </div>
              <div className="flex justify-between text-sm mb-2">
                <span className="text-muted">{tBooking('returnDate')}:</span>
                <span className="text-text font-medium">{new Date(returnDate).toLocaleDateString()}</span>
              </div>
              <div className="flex justify-between text-lg font-bold pt-2 border-t border-border">
                <span className="text-text">{tBooking('total')}:</span>
                <span className="text-ocean">{formatCurrency(displayTotal, currency)}</span>
              </div>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setShowConfirmDialog(false)}
                disabled={isSubmitting}
                className="flex-1 px-4 py-3 bg-surface hover:bg-hover text-text rounded-lg font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {tBooking('cancelDialog')}
              </button>
              <button
                onClick={handleConfirmBooking}
                disabled={isSubmitting}
                className="flex-1 px-4 py-3 bg-gradient-nusa text-white rounded-lg font-semibold hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {isSubmitting ? (
                  <>
                    <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    <span>{tBooking('processing')}</span>
                  </>
                ) : (
                  tBooking('confirmButton')
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Success Message with Backdrop */}
      {showSuccess && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[100]">
          <div className="bg-island text-white px-8 py-6 rounded-xl shadow-2xl flex flex-col items-center gap-3 animate-in zoom-in-95">
            <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center">
              <Check size={32} strokeWidth={3} />
            </div>
            <div className="text-center">
              <p className="text-xl font-bold">{tBooking('created')}</p>
              <p className="text-sm opacity-90 mt-1">Redirecting to dashboard...</p>
            </div>
          </div>
        </div>
      )}

      {/* PayPal Payment Checkout Modal */}
      <PayPalCheckout
        isOpen={showPaymentModal}
        onClose={handlePaymentClose}
        onSuccess={handlePaymentSuccess}
        onError={handlePaymentError}
        sessionId={paymentSessionId}
        checkoutUrl={paymentCheckoutUrl}
        amount={totalEUR}
        currency={currency}
        bookingDetails={{
          bikeName: bike.title,
          days: days,
          pickupDate: pickupDate ? new Date(pickupDate).toLocaleDateString() : '',
          returnDate: returnDate ? new Date(returnDate).toLocaleDateString() : '',
        }}
      />
    </div>
  );
}
