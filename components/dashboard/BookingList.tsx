'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import { useLocale } from 'next-intl';
import { Package, Loader2, Check } from 'lucide-react';
import { useUserBookings } from '@/hooks/useUserBookings';
import { BookingData } from '@/lib/rtdb/bookings';
import BookingCard from './BookingCard';
import BookingDetailsDrawer from './BookingDetailsDrawer';

export default function BookingList() {
  const t = useTranslations('booking');
  const tCommon = useTranslations('common');
  const router = useRouter();
  const locale = useLocale();
  const { bookings, loading, error } = useUserBookings();
  const [selectedBooking, setSelectedBooking] = useState<BookingData | null>(null);
  const [showSuccessToast, setShowSuccessToast] = useState(false);

  const handleViewDetails = (booking: BookingData) => {
    setSelectedBooking(booking);
  };

  const handleCloseDetails = () => {
    setSelectedBooking(null);
  };

  const handleCancelSuccess = () => {
    setShowSuccessToast(true);
    setTimeout(() => setShowSuccessToast(false), 3000);
  };

  if (loading) {
    return (
      <div className="space-y-4">
        {[1, 2, 3].map((i) => (
          <div key={i} className="bg-card border border-border rounded-xl p-6 animate-pulse">
            <div className="flex gap-4">
              <div className="w-32 h-32 bg-surface rounded-lg" />
              <div className="flex-1 space-y-3">
                <div className="h-6 bg-surface rounded w-1/3" />
                <div className="h-4 bg-surface rounded w-1/4" />
                <div className="h-4 bg-surface rounded w-1/2" />
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl p-6 text-center">
        <p className="text-red-600 dark:text-red-400">{tCommon('error')}: {error}</p>
      </div>
    );
  }

  if (bookings.length === 0) {
    return (
      <div className="bg-card border border-border rounded-xl p-12 text-center">
        <Package className="w-16 h-16 text-muted mx-auto mb-4" />
        <h3 className="text-xl font-semibold text-text mb-2">{t('list.empty')}</h3>
        <p className="text-muted mb-6">{t('list.emptyDescription')}</p>
        <button
          onClick={() => router.push(`/${locale}/explore`)}
          className="px-6 py-3 bg-gradient-nusa text-white rounded-lg hover:opacity-90 transition-opacity font-medium"
        >
          {t('list.exploreBikes')}
        </button>
      </div>
    );
  }

  return (
    <>
      <div className="space-y-4">
        {bookings.map((booking) => (
          <BookingCard
            key={booking.bookingId}
            booking={booking}
            onViewDetails={() => handleViewDetails(booking)}
            onCancelSuccess={handleCancelSuccess}
          />
        ))}
      </div>

      {/* Booking Details Drawer */}
      {selectedBooking && (
        <BookingDetailsDrawer
          booking={selectedBooking}
          isOpen={!!selectedBooking}
          onClose={handleCloseDetails}
        />
      )}

      {/* Success Toast */}
      {showSuccessToast && (
        <div className="fixed bottom-4 right-4 bg-island text-white px-6 py-3 rounded-lg shadow-lg flex items-center gap-2 animate-in slide-in-from-bottom-5 z-50">
          <Check size={20} />
          <span>{t('cancel.success')}</span>
        </div>
      )}
    </>
  );
}
