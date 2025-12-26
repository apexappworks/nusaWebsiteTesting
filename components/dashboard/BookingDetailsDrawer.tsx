'use client';

import { useTranslations } from 'next-intl';
import { X, Calendar, MapPin, CreditCard, Clock } from 'lucide-react';
import { BookingData } from '@/lib/rtdb/bookings';
import { useBike } from '@/hooks/useBike';
import { formatCurrency } from '@/lib/currency';
import Image from 'next/image';

interface BookingDetailsDrawerProps {
  booking: BookingData;
  isOpen: boolean;
  onClose: () => void;
}

export default function BookingDetailsDrawer({ booking, isOpen, onClose }: BookingDetailsDrawerProps) {
  const t = useTranslations('booking');
  const { bike } = useBike(booking.bikeId);

  const pickUpDate = new Date(booking.pickUpDate);
  const returnDate = new Date(booking.returnDate);
  const createdDate = new Date(booking.createdAt);

  const statusColors = {
    PENDING: 'bg-yellow-100 dark:bg-yellow-900/20 text-yellow-800 dark:text-yellow-300 border-yellow-200 dark:border-yellow-800',
    CONFIRMED: 'bg-green-100 dark:bg-green-900/20 text-green-800 dark:text-green-300 border-green-200 dark:border-green-800',
    CANCELLED: 'bg-red-100 dark:bg-red-900/20 text-red-800 dark:text-red-300 border-red-200 dark:border-red-800',
  };

  if (!isOpen) return null;

  return (
    <>
      {/* Overlay */}
      <div
        className="fixed inset-0 bg-black/50 z-40 transition-opacity"
        onClick={onClose}
      />

      {/* Drawer */}
      <div className="fixed inset-y-0 right-0 w-full md:w-[600px] bg-bg z-50 shadow-2xl overflow-y-auto">
        <div className="sticky top-0 bg-card border-b border-border px-6 py-4 flex items-center justify-between z-10">
          <h2 className="text-2xl font-bold text-text">{t('details.title')}</h2>
          <button
            onClick={onClose}
            className="w-10 h-10 rounded-full hover:bg-surface flex items-center justify-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ocean"
            aria-label="Close"
          >
            <X size={24} className="text-muted" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Status Badge */}
          <div className="flex items-center justify-between">
            <span className={`px-4 py-2 rounded-full text-sm font-medium border ${statusColors[booking.status]}`}>
              {t(`status.${booking.status}`)}
            </span>
            <p className="text-sm text-muted">
              {t('details.bookingId')}: {booking.bookingId.slice(0, 8)}...
            </p>
          </div>

          {/* Bike Card */}
          {bike && (
            <div className="bg-card border border-border rounded-xl overflow-hidden">
              {bike.images?.[0] && (
                <div className="relative w-full h-48">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={bike.images[0]}
                    alt={bike.title}
                    className="absolute inset-0 w-full h-full object-cover"
                  />
                </div>
              )}
              <div className="p-4">
                <h3 className="text-xl font-semibold text-text mb-2">{bike.title}</h3>
                <div className="flex items-center gap-2 text-sm text-muted mb-3">
                  <MapPin size={16} />
                  <span>{booking.area}</span>
                </div>
                {(() => {
                  // Handle both nested and flat structures
                  const bikeData = bike as any;
                  const transmission = bikeData.specs?.transmission || bikeData.transmission;
                  const engineCC = bikeData.specs?.engineCC || bikeData.engineCC;
                  
                  return (transmission || engineCC) && (
                    <div className="flex flex-wrap gap-2">
                      {transmission && (
                        <span className="px-2 py-1 bg-surface text-xs rounded">
                          {transmission}
                        </span>
                      )}
                      {engineCC && (
                        <span className="px-2 py-1 bg-surface text-xs rounded">
                          {engineCC}cc
                        </span>
                      )}
                    </div>
                  );
                })()}
              </div>
            </div>
          )}

          {/* Booking Details */}
          <div className="bg-card border border-border rounded-xl p-6 space-y-4">
            <h3 className="text-lg font-semibold text-text mb-4">{t('details.bookingDetails')}</h3>

            {/* Dates */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <div className="flex items-center gap-2 text-sm text-muted mb-1">
                  <Calendar size={16} />
                  <span>{t('pickupDate')}</span>
                </div>
                <p className="text-text font-medium">{pickUpDate.toLocaleDateString()}</p>
                <p className="text-sm text-muted">{pickUpDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
              </div>
              <div>
                <div className="flex items-center gap-2 text-sm text-muted mb-1">
                  <Calendar size={16} />
                  <span>{t('returnDate')}</span>
                </div>
                <p className="text-text font-medium">{returnDate.toLocaleDateString()}</p>
                <p className="text-sm text-muted">{returnDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
              </div>
            </div>

            {/* Duration */}
            <div className="pt-4 border-t border-border">
              <div className="flex items-center gap-2 text-sm text-muted mb-1">
                <Clock size={16} />
                <span>{t('details.duration')}</span>
              </div>
              <p className="text-text font-medium">
                {booking.days} {booking.days === 1 ? t('day') : t('days')}
              </p>
            </div>

            {/* Created */}
            <div className="pt-4 border-t border-border">
              <p className="text-sm text-muted mb-1">{t('details.createdAt')}</p>
              <p className="text-text">{createdDate.toLocaleString()}</p>
            </div>

            {/* Cancelled Info */}
            {booking.status === 'CANCELLED' && booking.cancelledAt && (
              <div className="pt-4 border-t border-border">
                <p className="text-sm text-muted mb-1">{t('details.cancelledAt')}</p>
                <p className="text-text">{new Date(booking.cancelledAt).toLocaleString()}</p>
                {booking.cancelledBy && (
                  <p className="text-sm text-muted mt-1">
                    {t('details.cancelledBy')}: {booking.cancelledBy}
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Price Breakdown */}
          <div className="bg-card border border-border rounded-xl p-6">
            <h3 className="text-lg font-semibold text-text mb-4">{t('details.priceBreakdown')}</h3>

            <div className="space-y-3">
              <div className="flex justify-between text-text">
                <span>{t('details.pricePerDay')}</span>
                <span>{formatCurrency(booking.pricePerDay, booking.currency)}</span>
              </div>
              <div className="flex justify-between text-text">
                <span>{t('details.numberOfDays')}</span>
                <span>{booking.days}</span>
              </div>
              <div className="pt-3 border-t border-border flex justify-between items-center">
                <span className="text-lg font-semibold text-text">{t('details.total')}</span>
                <div className="text-right">
                  <p className="text-2xl font-bold text-text">
                    {formatCurrency(booking.total, booking.currency)}
                  </p>
                  <div className="flex items-center gap-2 text-sm text-muted mt-1">
                    <CreditCard size={14} />
                    <span>{booking.currency}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Notes */}
          {booking.notes && (
            <div className="bg-card border border-border rounded-xl p-6">
              <h3 className="text-lg font-semibold text-text mb-2">{t('details.notes')}</h3>
              <p className="text-text">{booking.notes}</p>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
