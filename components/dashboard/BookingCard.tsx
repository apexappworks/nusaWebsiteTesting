'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { Calendar, MapPin, AlertCircle, Star } from 'lucide-react';
import { BookingData } from '@/lib/rtdb/bookings';
import { useBike } from '@/hooks/useBike';
import { formatCurrency } from '@/lib/currency';
import { useCancelBooking } from '@/hooks/useCancelBooking';
import { submitReview } from '@/app/actions/reviews';
import { useAuth } from '@/lib/firebase/AuthProvider';
import ReviewModal from '@/components/ReviewModal';
import Image from 'next/image';

interface BookingCardProps {
  booking: BookingData;
  onViewDetails: () => void;
  onCancelSuccess: () => void;
}

export default function BookingCard({ booking, onViewDetails, onCancelSuccess }: BookingCardProps) {
  const t = useTranslations('booking');
  const tCommon = useTranslations('common');
  const { user } = useAuth();
  const { bike } = useBike(booking.bikeId);
  const { cancelBooking, cancelling } = useCancelBooking();
  const [showCancelConfirm, setShowCancelConfirm] = useState(false);
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [submittingReview, setSubmittingReview] = useState(false);

  const pickUpDate = new Date(booking.pickUpDate);
  const returnDate = new Date(booking.returnDate);
  
  // Normalize status to uppercase for consistency
  const normalizedStatus = booking.status?.toUpperCase() || 'PENDING';
  const statusForTranslation = booking.status?.toLowerCase() || 'pending';
  const hasReviewed = (booking as any).reviewed || false;

  const statusColors: Record<string, string> = {
    PENDING: 'bg-yellow-100 dark:bg-yellow-900/20 text-yellow-800 dark:text-yellow-300 border-yellow-200 dark:border-yellow-800',
    CONFIRMED: 'bg-green-100 dark:bg-green-900/20 text-green-800 dark:text-green-300 border-green-200 dark:border-green-800',
    ACCEPTED: 'bg-green-100 dark:bg-green-900/20 text-green-800 dark:text-green-300 border-green-200 dark:border-green-800',
    COMPLETED: 'bg-blue-100 dark:bg-blue-900/20 text-blue-800 dark:text-blue-300 border-blue-200 dark:border-blue-800',
    CANCELLED: 'bg-red-100 dark:bg-red-900/20 text-red-800 dark:text-red-300 border-red-200 dark:border-red-800',
    REJECTED: 'bg-red-100 dark:bg-red-900/20 text-red-800 dark:text-red-300 border-red-200 dark:border-red-800',
  };

  const handleCancelClick = () => {
    setShowCancelConfirm(true);
  };

  const handleConfirmCancel = async () => {
    try {
      await cancelBooking(booking.bookingId);
      setShowCancelConfirm(false);
      onCancelSuccess();
    } catch (error) {
      // Error handled by hook
      setShowCancelConfirm(false);
    }
  };

  return (
    <>
      <div className="bg-card border border-border rounded-xl p-6 hover:shadow-lg transition-shadow">
        <div className="flex flex-col md:flex-row gap-4">
          {/* Bike Image */}
          {bike?.images?.[0] && (
            <div className="w-full md:w-32 h-32 rounded-lg overflow-hidden flex-shrink-0 relative">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={bike.images[0]}
                alt={bike.title}
                className="absolute inset-0 w-full h-full object-cover"
              />
            </div>
          )}

          {/* Booking Details */}
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between mb-3">
              <div className="flex-1">
                <h3 className="text-lg font-semibold text-text mb-1">
                  {bike?.title || `Bike ${booking.bikeId}`}
                </h3>
                <div className="flex items-center gap-2 text-sm text-muted">
                  <MapPin size={14} />
                  <span>{booking.area}</span>
                </div>
              </div>
              <span className={`px-3 py-1 rounded-full text-xs font-medium border ${statusColors[normalizedStatus] || statusColors.PENDING}`}>
                {t(`status.${statusForTranslation}`)}
              </span>
            </div>

            {/* Dates */}
            <div className="grid grid-cols-2 gap-4 mb-4">
              <div>
                <p className="text-xs text-muted mb-1">{t('pickupDate')}</p>
                <div className="flex items-center gap-2 text-sm text-text">
                  <Calendar size={14} />
                  <span>{pickUpDate.toLocaleDateString()}</span>
                </div>
              </div>
              <div>
                <p className="text-xs text-muted mb-1">{t('returnDate')}</p>
                <div className="flex items-center gap-2 text-sm text-text">
                  <Calendar size={14} />
                  <span>{returnDate.toLocaleDateString()}</span>
                </div>
              </div>
            </div>

            {/* Price & Actions */}
            <div className="flex items-center justify-between pt-4 border-t border-border">
              <div>
                <p className="text-xs text-muted">{booking.days} {booking.days === 1 ? t('day') : t('days')}</p>
                <p className="text-xl font-bold text-text">
                  {formatCurrency(booking.total, booking.currency)}
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={onViewDetails}
                  className="px-4 py-2 text-sm font-medium text-ocean hover:text-turquoise border border-ocean hover:border-turquoise rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ocean"
                >
                  {t('view')}
                </button>
                {normalizedStatus === 'PENDING' && (
                  <button
                    onClick={handleCancelClick}
                    disabled={cancelling}
                    className="px-4 py-2 text-sm font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
                  >
                    {cancelling ? tCommon('loading') : t('cancelButton')}
                  </button>
                )}
                {normalizedStatus === 'COMPLETED' && !hasReviewed && (
                  <button
                    onClick={() => setShowReviewModal(true)}
                    className="px-4 py-2 text-sm font-medium text-white bg-gradient-nusa hover:opacity-90 rounded-lg transition-all flex items-center gap-2 shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ocean"
                  >
                    <Star size={16} />
                    Give Feedback
                  </button>
                )}
                {hasReviewed && (
                  <div className="px-4 py-2 text-sm font-medium text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg flex items-center gap-2">
                    <Star size={16} className="fill-current" />
                    Reviewed
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Review Modal */}
      <ReviewModal
        isOpen={showReviewModal}
        onClose={() => setShowReviewModal(false)}
        bikeName={bike?.title || 'Bike'}
        onSubmit={async (rating, review) => {
          setSubmittingReview(true);
          try {
            const displayName = user?.displayName || user?.email?.split('@')[0] || 'User';
            const result = await submitReview({
              bikeId: booking.bikeId,
              bookingId: booking.bookingId,
              userId: booking.userId,
              userName: displayName,
              rating,
              review,
            });
            if (!result.success) {
              throw new Error(result.error);
            }
          } finally {
            setSubmittingReview(false);
          }
        }}
      />

      {/* Cancel Confirmation Modal */}
      {showCancelConfirm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-card border border-border rounded-2xl p-6 max-w-md w-full shadow-2xl">
            <div className="flex items-start gap-3 mb-4">
              <div className="w-10 h-10 rounded-full bg-red-100 dark:bg-red-900/20 flex items-center justify-center flex-shrink-0">
                <AlertCircle className="text-red-600 dark:text-red-400" size={20} />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-text mb-2">
                  {t('cancel.confirm')}
                </h3>
                <p className="text-sm text-muted">
                  {t('cancel.confirmMessage')}
                </p>
              </div>
            </div>

            <div className="flex gap-3 justify-end">
              <button
                onClick={() => setShowCancelConfirm(false)}
                disabled={cancelling}
                className="px-4 py-2 text-sm font-medium text-text hover:bg-surface border border-border rounded-lg transition-colors disabled:opacity-50"
              >
                {tCommon('cancel')}
              </button>
              <button
                onClick={handleConfirmCancel}
                disabled={cancelling}
                className="px-4 py-2 text-sm font-medium text-white bg-red-600 hover:bg-red-700 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {cancelling ? tCommon('loading') : t('cancel.confirmButton')}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
