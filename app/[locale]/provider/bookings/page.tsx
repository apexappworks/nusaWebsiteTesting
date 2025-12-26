'use client';

export const dynamic = "force-dynamic";

import { useState } from 'react';
import { useProviderBookings } from '@/lib/hooks/useProviderBookings';
import { acceptBooking, rejectBooking, completeBooking } from '@/app/actions/provider';
import { Check, X, CheckCircle, Clock, Filter } from 'lucide-react';
import { useCurrency } from '@/lib/CurrencyProvider';
import { convert, formatCurrency } from '@/lib/currency';
import { useTranslations } from 'next-intl';
import ConfirmDialog from '@/components/ConfirmDialog';

type BookingStatus = 'all' | 'pending' | 'accepted' | 'confirmed' | 'completed' | 'rejected' | 'cancelled';

export default function ProviderBookingsPage() {
  const t = useTranslations('provider.bookings');
  const { bookings, loading } = useProviderBookings();
  const { currency } = useCurrency();
  
  const [filterStatus, setFilterStatus] = useState<BookingStatus>('all');
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [confirmDialog, setConfirmDialog] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    type: 'danger' | 'success' | 'warning' | 'info';
    onConfirm: () => void;
  }>({ isOpen: false, title: '', message: '', type: 'info', onConfirm: () => {} });

  const filteredBookings = filterStatus === 'all'
    ? bookings
    : bookings.filter(b => {
        const normalizedStatus = b.status?.toLowerCase();
        // Handle accepted/confirmed as synonyms
        if (filterStatus === 'accepted' || filterStatus === 'confirmed') {
          return normalizedStatus === 'accepted' || normalizedStatus === 'confirmed';
        }
        return normalizedStatus === filterStatus.toLowerCase();
      });

  const handleAccept = async (bookingId: string) => {
    setConfirmDialog({
      isOpen: true,
      title: t('acceptTitle'),
      message: t('confirmAccept'),
      type: 'success',
      onConfirm: async () => {
        setActionLoading(bookingId);
        try {
          const result = await acceptBooking({ bookingId, status: 'ACCEPTED' });
          if (!result.success) {
            setConfirmDialog({
              isOpen: true,
              title: t('errorTitle'),
              message: result.error || t('failedToAccept'),
              type: 'danger',
              onConfirm: () => {},
            });
          }
        } catch (error) {
          console.error('[handleAccept] Error:', error);
          setConfirmDialog({
            isOpen: true,
            title: t('errorTitle'),
            message: t('failedToAcceptRetry'),
            type: 'danger',
            onConfirm: () => {},
          });
        } finally {
          setActionLoading(null);
        }
      },
    });
  };

  const handleReject = async (bookingId: string) => {
    setConfirmDialog({
      isOpen: true,
      title: t('rejectTitle'),
      message: t('confirmReject'),
      type: 'danger',
      onConfirm: async () => {
        setActionLoading(bookingId);
        try {
          const result = await rejectBooking({ bookingId, status: 'REJECTED' });
          if (!result.success) {
            setConfirmDialog({
              isOpen: true,
              title: t('errorTitle'),
              message: result.error || t('failedToReject'),
              type: 'danger',
              onConfirm: () => {},
            });
          }
        } catch (error) {
          console.error('[handleReject] Error:', error);
          setConfirmDialog({
            isOpen: true,
            title: t('errorTitle'),
            message: t('failedToRejectRetry'),
            type: 'danger',
            onConfirm: () => {},
          });
        } finally {
          setActionLoading(null);
        }
      },
    });
  };

  const handleComplete = async (bookingId: string) => {
    setConfirmDialog({
      isOpen: true,
      title: t('completeTitle'),
      message: t('confirmComplete'),
      type: 'success',
      onConfirm: async () => {
        setActionLoading(bookingId);
        try {
          const result = await completeBooking({ bookingId, status: 'COMPLETED' });
          if (!result.success) {
            setConfirmDialog({
              isOpen: true,
              title: t('errorTitle'),
              message: result.error || t('failedToComplete'),
              type: 'danger',
              onConfirm: () => {},
            });
          }
        } catch (error) {
          console.error('[handleComplete] Error:', error);
          setConfirmDialog({
            isOpen: true,
            title: t('errorTitle'),
            message: t('failedToCompleteRetry'),
            type: 'danger',
            onConfirm: () => {},
          });
        } finally {
          setActionLoading(null);
        }
      },
    });
  };

  const getStatusColor = (status: string) => {
    const normalized = status?.toLowerCase();
    switch (normalized) {
      case 'pending': return 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400';
      case 'accepted':
      case 'confirmed': return 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400';
      case 'completed': return 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400';
      case 'rejected': return 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400';
      case 'cancelled': return 'bg-gray-100 text-gray-700 dark:bg-gray-900/30 dark:text-gray-400';
      default: return 'bg-gray-100 text-gray-700 dark:bg-gray-900/30 dark:text-gray-400';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-text">{t('title')}</h1>
        <p className="text-muted mt-1">{t('subtitle')}</p>
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-2 flex-wrap">
        {(['all', 'pending', 'confirmed', 'completed', 'rejected', 'cancelled'] as BookingStatus[]).map(status => (
          <button
            key={status}
            onClick={() => setFilterStatus(status)}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              filterStatus === status
                ? 'bg-ocean text-white'
                : 'bg-surface border border-border text-text hover:bg-border'
            }`}
          >
            {t(status)}
            {status !== 'all' && (
              <span className="ml-2 text-xs opacity-75">
                ({bookings.filter(b => b.status?.toLowerCase() === status.toLowerCase()).length})
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Bookings List */}
      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map(i => (
            <div key={i} className="animate-pulse bg-card border border-border rounded-xl h-40" />
          ))}
        </div>
      ) : filteredBookings.length === 0 ? (
        <div className="bg-card border border-border rounded-xl p-12 text-center">
          <Clock className="mx-auto text-muted mb-4" size={48} />
          <h3 className="text-xl font-bold text-text mb-2">
            {filterStatus === 'all' ? t('noBookings') : t('noFilteredBookings', { status: t(filterStatus) })}
          </h3>
          <p className="text-muted">
            {filterStatus === 'pending'
              ? t('pendingDesc')
              : t('bookingsWillAppear')}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredBookings.map(booking => {
            const isProcessing = actionLoading === booking.id;
            const normalizedStatus = booking.status?.toLowerCase();
            const isPending = normalizedStatus === 'pending';
            const isAccepted = normalizedStatus === 'accepted' || normalizedStatus === 'confirmed';
            const providerShare = (booking.subtotalEUR || 0) * 0.85;

            return (
              <div key={booking.id} className="bg-card border border-border rounded-xl p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-lg font-bold text-text">
                        {booking.bikeTitle || t('bike')}
                      </h3>
                      <span className={`inline-flex px-3 py-1 text-xs font-medium rounded-full ${getStatusColor(booking.status)}`}>
                        {booking.status.toUpperCase()}
                      </span>
                    </div>
                    <p className="text-sm text-muted">{t('bookingId')}: {booking.id}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-bold text-ocean">
                      {formatCurrency(convert(booking.subtotalEUR || 0, 'EUR', currency), currency)}
                    </p>
                    <p className="text-sm text-green-600">
                      {t('yourShare', { amount: formatCurrency(convert(providerShare, 'EUR', currency), currency) })}
                    </p>
                  </div>
                </div>

                {/* Booking Details Grid */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4 p-4 bg-surface rounded-lg">
                  <div>
                    <p className="text-sm text-muted mb-1">{t('pickupDate')}</p>
                    <p className="font-medium text-text">
                      {new Date(booking.pickupDate).toLocaleDateString()}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-muted mb-1">{t('returnDate')}</p>
                    <p className="font-medium text-text">
                      {new Date(booking.returnDate).toLocaleDateString()}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-muted mb-1">{t('duration')}</p>
                    <p className="font-medium text-text">{booking.days} {t('days')}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted mb-1">{t('area')}</p>
                    <p className="font-medium text-text">{(booking as any).area || 'N/A'}</p>
                  </div>
                </div>

                {/* User Info */}
                <div className="mb-4 p-4 bg-surface rounded-lg">
                  <p className="text-sm text-muted mb-1">{t('customer')}</p>
                  <p className="font-medium text-text">{t('userId')}: {booking.userId}</p>
                </div>

                {/* Actions */}
                {isPending && (
                  <div className="flex gap-3">
                    <button
                      onClick={() => handleAccept(booking.id)}
                      disabled={isProcessing}
                      className="flex-1 flex items-center justify-center gap-2 px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50"
                    >
                      <Check size={20} />
                      {isProcessing ? t('processing') : t('acceptBooking')}
                    </button>
                    <button
                      onClick={() => handleReject(booking.id)}
                      disabled={isProcessing}
                      className="flex-1 flex items-center justify-center gap-2 px-6 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50"
                    >
                      <X size={20} />
                      {isProcessing ? t('processing') : t('rejectBooking')}
                    </button>
                  </div>
                )}

                {isAccepted && (
                  <div className="flex gap-3">
                    <button
                      onClick={() => handleComplete(booking.id)}
                      disabled={isProcessing}
                      className="flex-1 flex items-center justify-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
                    >
                      <CheckCircle size={20} />
                      {isProcessing ? t('processing') : t('markCompleted')}
                    </button>
                  </div>
                )}

                {(normalizedStatus === 'completed' || normalizedStatus === 'rejected' || normalizedStatus === 'cancelled' || normalizedStatus === 'canceled') && (
                  <div className="p-4 bg-surface rounded-lg text-center">
                    <p className="text-sm text-muted">
                      {normalizedStatus === 'completed' && t('completedMsg')}
                      {normalizedStatus === 'rejected' && t('rejectedMsg')}
                      {(normalizedStatus === 'cancelled' || normalizedStatus === 'canceled') && t('cancelledMsg')}
                    </p>
                  </div>
                )}

                {/* Timestamps */}
                <div className="mt-4 pt-4 border-t border-border flex justify-between text-xs text-muted">
                  <span>
                    {t('created')}: {booking.createdAt ? new Date(booking.createdAt).toLocaleString() : 'N/A'}
                  </span>
                  {normalizedStatus !== 'pending' && (
                    <span>
                      {t('updated')}: {(booking as any).acceptedAt || (booking as any).rejectedAt || (booking as any).completedAt
                        ? new Date((booking as any).acceptedAt || (booking as any).rejectedAt || (booking as any).completedAt || 0).toLocaleString()
                        : 'N/A'}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Confirm Dialog */}
      <ConfirmDialog
        isOpen={confirmDialog.isOpen}
        onClose={() => setConfirmDialog({ ...confirmDialog, isOpen: false })}
        onConfirm={confirmDialog.onConfirm}
        title={confirmDialog.title}
        message={confirmDialog.message}
        type={confirmDialog.type}
        confirmText={t('confirm')}
        cancelText={t('cancel')}
      />
    </div>
  );
}
