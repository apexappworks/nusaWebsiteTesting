'use client';

export const dynamic = "force-dynamic";

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { useRouter, usePathname } from 'next/navigation';
import { useAuth } from '@/lib/firebase/AuthProvider';
import { useUserBookings } from '@/hooks/useUserBookings';
import { useBike } from '@/hooks/useBike';
import RequireAuth from '@/components/RequireAuth';
import ReviewModal from '@/components/ReviewModal';
import { LogOut, User, Mail, Calendar, Package, Loader2, Star } from 'lucide-react';
import { formatCurrency } from '@/lib/currency';
import { BookingData } from '@/lib/rtdb/bookings';
import { submitReview } from '@/app/actions/reviews';

function BookingCard({ booking, userName }: { booking: BookingData; userName: string }) {
  const tBooking = useTranslations('booking');
  const { bike } = useBike(booking.bikeId);
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  
  const pickUpDate = new Date(booking.pickUpDate);
  const returnDate = new Date(booking.returnDate);
  const isCompleted = booking.status?.toUpperCase() === 'COMPLETED';
  const hasReviewed = (booking as any).reviewed || false;
  
  const statusColors: Record<string, string> = {
    PENDING: 'bg-yellow-100 dark:bg-yellow-900/20 text-yellow-800 dark:text-yellow-300 border-yellow-200 dark:border-yellow-800',
    CONFIRMED: 'bg-green-100 dark:bg-green-900/20 text-green-800 dark:text-green-300 border-green-200 dark:border-green-800',
    CANCELLED: 'bg-red-100 dark:bg-red-900/20 text-red-800 dark:text-red-300 border-red-200 dark:border-red-800',
    REJECTED: 'bg-red-100 dark:bg-red-900/20 text-red-800 dark:text-red-300 border-red-200 dark:border-red-800',
    COMPLETED: 'bg-blue-100 dark:bg-blue-900/20 text-blue-800 dark:text-blue-300 border-blue-200 dark:border-blue-800',
  };

  const normalizedStatus = booking.status?.toUpperCase() || 'PENDING';
  const statusForTranslation = normalizedStatus.toLowerCase();
  const statusColor = statusColors[normalizedStatus] || statusColors.PENDING;

  return (
    <div className="p-3 sm:p-4 bg-surface border border-border rounded-lg">
      <div className="flex flex-col sm:flex-row sm:items-start justify-between mb-3 gap-2">
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-text mb-1 text-sm sm:text-base truncate">
            {bike?.title || `Bike ${booking.bikeId}`}
          </h3>
          <p className="text-xs sm:text-sm text-muted">{booking.area}</p>
        </div>
        <span className={`px-2 sm:px-3 py-1 rounded-full text-xs font-medium border ${statusColor} whitespace-nowrap`}>
          {tBooking(`status.${statusForTranslation}` as any) || normalizedStatus}
        </span>
      </div>
      
      <div className="grid grid-cols-2 gap-3 sm:gap-4 text-xs sm:text-sm mb-3">
        <div>
          <p className="text-muted">Pick-up</p>
          <p className="text-text font-medium">{pickUpDate.toLocaleDateString()}</p>
        </div>
        <div>
          <p className="text-muted">Return</p>
          <p className="text-text font-medium">{returnDate.toLocaleDateString()}</p>
        </div>
      </div>
      
      <div className="flex items-center justify-between pt-3 border-t border-border">
        <div>
          <p className="text-xs sm:text-sm text-muted">{booking.days} {booking.days === 1 ? 'day' : 'days'}</p>
        </div>
        <p className="text-base sm:text-lg font-bold text-text">
          {formatCurrency(booking.total, booking.currency)}
        </p>
      </div>

      {/* Review Button for Completed Bookings */}
      {isCompleted && !hasReviewed && (
        <button
          onClick={() => setShowReviewModal(true)}
          className="w-full mt-3 px-4 py-2 bg-gradient-nusa text-white rounded-lg hover:opacity-90 transition-all flex items-center justify-center gap-2 font-medium shadow-lg"
        >
          <Star size={18} />
          Write a Review
        </button>
      )}

      {hasReviewed && (
        <div className="mt-3 px-4 py-2 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg text-center">
          <p className="text-sm text-green-600 dark:text-green-400 font-medium">✓ Review Submitted</p>
        </div>
      )}

      {/* Review Modal */}
      <ReviewModal
        isOpen={showReviewModal}
        onClose={() => setShowReviewModal(false)}
        bikeName={bike?.title || 'Bike'}
        onSubmit={async (rating, review) => {
          setSubmitting(true);
          try {
            const result = await submitReview({
              bikeId: booking.bikeId,
              bookingId: booking.bookingId,
              userId: booking.userId,
              userName: userName,
              rating,
              review,
            });
            if (!result.success) {
              throw new Error(result.error);
            }
          } finally {
            setSubmitting(false);
          }
        }}
      />
    </div>
  );
}

function DashboardContent() {
  const t = useTranslations('dashboard');
  const tNav = useTranslations('navbar');
  const tBooking = useTranslations('booking');
  const router = useRouter();
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const { bookings, loading: bookingsLoading } = useUserBookings();

  const handleLogout = async () => {
    try {
      await logout();
      // Extract locale from pathname
      const locale = pathname.split('/')[1] || 'en';
      router.push(`/${locale}`);
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  const displayName = user?.displayName || user?.email?.split('@')[0] || 'User';
  const email = user?.email || '';

  return (
    <div className="min-h-screen bg-bg py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        {/* Welcome Card */}
        <div className="bg-card border border-border rounded-2xl shadow-xl p-4 sm:p-6 lg:p-8 mb-8">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3 sm:gap-4">
              <div className="w-12 h-12 sm:w-16 sm:h-16 bg-gradient-nusa rounded-full flex items-center justify-center text-white text-lg sm:text-2xl font-bold">
                {displayName[0].toUpperCase()}
              </div>
              <div>
                <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold text-text">
                  Welcome, {displayName}!
                </h1>
                <p className="text-muted mt-1 text-sm sm:text-base">Manage your account and bookings</p>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 px-3 sm:px-4 py-2 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ocean text-sm sm:text-base"
            >
              <LogOut size={16} className="sm:hidden" />
              <LogOut size={18} className="hidden sm:block" />
              <span>{tNav('logout')}</span>
            </button>
          </div>
        </div>

        {/* Account Info */}
        <div className="bg-card border border-border rounded-2xl shadow-xl p-4 sm:p-6 lg:p-8 mb-8">
          <h2 className="text-xl sm:text-2xl font-bold text-text mb-4 sm:mb-6">Account Information</h2>
          
          <div className="space-y-3 sm:space-y-4">
            <div className="flex items-center gap-3 p-3 sm:p-4 bg-surface rounded-lg">
              <User className="text-muted flex-shrink-0" size={18} />
              <div className="min-w-0 flex-1">
                <p className="text-xs sm:text-sm text-muted">Display Name</p>
                <p className="text-text font-medium text-sm sm:text-base truncate">{displayName}</p>
              </div>
            </div>

            <div className="flex items-center gap-3 p-3 sm:p-4 bg-surface rounded-lg">
              <Mail className="text-muted flex-shrink-0" size={18} />
              <div className="min-w-0 flex-1">
                <p className="text-xs sm:text-sm text-muted">Email Address</p>
                <p className="text-text font-medium text-sm sm:text-base truncate">{email}</p>
              </div>
            </div>

            <div className="flex items-center gap-3 p-3 sm:p-4 bg-surface rounded-lg">
              <Calendar className="text-muted flex-shrink-0" size={18} />
              <div className="min-w-0 flex-1">
                <p className="text-xs sm:text-sm text-muted">Member Since</p>
                <p className="text-text font-medium text-sm sm:text-base">
                  {user?.metadata?.creationTime 
                    ? new Date(user.metadata.creationTime).toLocaleDateString()
                    : 'Recently'}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Recent Bookings */}
        <div className="bg-card border border-border rounded-2xl shadow-xl p-4 sm:p-6 lg:p-8 mb-8">
          <h2 className="text-xl sm:text-2xl font-bold text-text mb-4 sm:mb-6">Recent Bookings</h2>
          
          {bookingsLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-8 h-8 text-ocean animate-spin" />
            </div>
          ) : bookings.length === 0 ? (
            <div className="text-center py-12">
              <Package className="w-16 h-16 text-muted mx-auto mb-4" />
              <p className="text-muted mb-4">No bookings yet</p>
              <button
                onClick={() => router.push('/explore')}
                className="px-6 py-2 bg-gradient-nusa text-white rounded-lg hover:opacity-90 transition-opacity"
              >
                Explore Bikes
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {bookings.slice(0, 3).map((booking) => (
                <BookingCard key={booking.bookingId} booking={booking} userName={displayName} />
              ))}
              {bookings.length > 3 && (
                <button
                  onClick={() => router.push('/bookings')}
                  className="w-full py-3 text-ocean hover:text-turquoise font-medium transition-colors"
                >
                  View all {bookings.length} bookings →
                </button>
              )}
            </div>
          )}
        </div>

        {/* Quick Actions */}
        <div className="bg-card border border-border rounded-2xl shadow-xl p-8">
          <h2 className="text-2xl font-bold text-text mb-6">Quick Actions</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <button
              onClick={() => router.push('/explore')}
              className="p-6 bg-surface hover:bg-hover rounded-lg transition-colors text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ocean"
            >
              <svg className="text-ocean mb-3" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M12 2L2 7l10 5 10-5-10-5z"/>
                <path d="M2 17l10 5 10-5M2 12l10 5 10-5"/>
              </svg>
              <h3 className="text-lg font-semibold text-text mb-2">Explore Bikes</h3>
              <p className="text-sm text-muted">Browse available motorcycles for rent</p>
            </button>

            <button
              onClick={() => router.push('/bookings')}
              className="p-6 bg-surface hover:bg-hover rounded-lg transition-colors text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ocean"
            >
              <Calendar className="text-ocean mb-3" size={32} />
              <h3 className="text-lg font-semibold text-text mb-2">All Bookings</h3>
              <p className="text-sm text-muted">View complete booking history</p>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <RequireAuth>
      <DashboardContent />
    </RequireAuth>
  );
}
