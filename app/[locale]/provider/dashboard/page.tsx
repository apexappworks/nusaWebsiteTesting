'use client';

export const dynamic = "force-dynamic";

import { useProviderBookings } from '@/lib/hooks/useProviderBookings';
import { useProviderBikes } from '@/lib/hooks/useProviderBikes';
import { DollarSign, Package, Clock, CheckCircle, TrendingUp } from 'lucide-react';
import { useCurrency } from '@/lib/CurrencyProvider';
import { convert, formatCurrency } from '@/lib/currency';
import { useTranslations } from 'next-intl';
import Link from 'next/link';

export default function ProviderDashboardPage() {
  const t = useTranslations('provider.dashboard');
  const { bookings, loading: bookingsLoading, stats } = useProviderBookings();
  const { bikes, loading: bikesLoading } = useProviderBikes();
  const { currency } = useCurrency();

  const loading = bookingsLoading || bikesLoading;

  const activeBikes = bikes.filter(b => b.active).length;
  const avgDailyRate = bikes.length > 0
    ? bikes.reduce((sum, b) => sum + b.dailyPriceEUR, 0) / bikes.length
    : 0;

  const recentBookings = bookings.slice(0, 5);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-text">{t('title')}</h1>
        <p className="text-muted mt-1">{t('subtitle')}</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        {/* Pending Requests */}
        <div className="bg-card border border-border rounded-xl p-4 sm:p-6">
          <div className="flex items-center gap-2 mb-2">
            <Clock className="text-orange-500" size={20} />
            <p className="text-sm text-muted">{t('pendingRequests')}</p>
          </div>
          <p className="text-3xl font-bold text-text">{loading ? t('loading') : stats.pending}</p>
          <Link href="/provider/bookings?status=pending" className="text-sm text-ocean hover:underline mt-2 inline-block">
            {t('viewRequests')}
          </Link>
        </div>

        {/* Active Bookings */}
        <div className="bg-card border border-border rounded-xl p-4 sm:p-6">
          <div className="flex items-center gap-2 mb-2">
            <CheckCircle className="text-green-500" size={18} />
            <p className="text-xs sm:text-sm text-muted">{t('activeBookings')}</p>
          </div>
          <p className="text-2xl sm:text-3xl font-bold text-text">{loading ? t('loading') : stats.accepted}</p>
          <Link href="/provider/bookings?status=accepted" className="text-xs sm:text-sm text-ocean hover:underline mt-2 inline-block">
            {t('viewActive')}
          </Link>
        </div>

        {/* Monthly Revenue */}
        <div className="bg-card border border-border rounded-xl p-4 sm:p-6">
          <div className="flex items-center gap-2 mb-2">
            <DollarSign className="text-blue-500" size={18} />
            <p className="text-xs sm:text-sm text-muted">{t('yourEarnings')}</p>
          </div>
          <p className="text-2xl sm:text-3xl font-bold text-text">
            {loading ? t('loading') : formatCurrency(convert(stats.providerShare, 'EUR', currency), currency)}
          </p>
          <Link href="/provider/earnings" className="text-xs sm:text-sm text-ocean hover:underline mt-2 inline-block">
            {t('viewDetails')}
          </Link>
        </div>

        {/* Active Bikes */}
        <div className="bg-card border border-border rounded-xl p-4 sm:p-6">
          <div className="flex items-center gap-2 mb-2">
            <Package className="text-purple-500" size={20} />
            <p className="text-sm text-muted">{t('activeBikes')}</p>
          </div>
          <p className="text-3xl font-bold text-text">
            {bikesLoading ? t('loading') : `${activeBikes} / ${bikes.length}`}
          </p>
          <Link href="/provider/bikes" className="text-sm text-ocean hover:underline mt-2 inline-block">
            {t('manageBikes')}
          </Link>
        </div>
      </div>

      {/* Performance Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
        <div className="bg-card border border-border rounded-xl p-4 sm:p-6">
          <div className="flex items-center gap-2 mb-2">
            <TrendingUp className="text-green-500" size={18} />
            <p className="text-xs sm:text-sm text-muted">{t('completedBookings')}</p>
          </div>
          <p className="text-xl sm:text-2xl font-bold text-text">{loading ? t('loading') : stats.completed}</p>
          <p className="text-xs sm:text-sm text-muted mt-1">{t('allTime')}</p>
        </div>

        <div className="bg-card border border-border rounded-xl p-4 sm:p-6">
          <div className="flex items-center gap-2 mb-2">
            <DollarSign className="text-blue-500" size={18} />
            <p className="text-xs sm:text-sm text-muted">{t('avgDailyRate')}</p>
          </div>
          <p className="text-xl sm:text-2xl font-bold text-text">
            {bikesLoading ? t('loading') : formatCurrency(convert(avgDailyRate, 'EUR', currency), currency)}
          </p>
          <p className="text-xs sm:text-sm text-muted mt-1">{t('acrossAllBikes')}</p>
        </div>

        <div className="bg-card border border-border rounded-xl p-4 sm:p-6 sm:col-span-2 lg:col-span-1">
          <div className="flex items-center gap-2 mb-2">
            <CheckCircle className="text-green-500" size={20} />
            <p className="text-sm text-muted">{t('totalRevenue')}</p>
          </div>
          <p className="text-2xl font-bold text-text">
            {loading ? t('loading') : formatCurrency(convert(stats.totalRevenue, 'EUR', currency), currency)}
          </p>
          <p className="text-sm text-muted mt-1">{t('monthlyEarnings')}</p>
        </div>
      </div>

      {/* Recent Bookings */}
      <div className="bg-card border border-border rounded-xl p-4 sm:p-6">
        <div className="flex items-center justify-between mb-4 sm:mb-6">
          <h2 className="text-lg sm:text-xl font-bold text-text">{t('recentBookings')}</h2>
          <Link href="/provider/bookings" className="text-xs sm:text-sm text-ocean hover:underline">
            {t('viewAll')}
          </Link>
        </div>

        {loading ? (
          <div className="space-y-4">
            {[1, 2, 3].map(i => (
              <div key={i} className="animate-pulse h-20 bg-surface rounded-lg" />
            ))}
          </div>
        ) : recentBookings.length === 0 ? (
          <div className="text-center py-12">
            <Clock className="mx-auto text-muted mb-4" size={48} />
            <p className="text-muted">{t('noBookings')}</p>
            <Link href="/provider/bikes" className="text-ocean hover:underline text-sm mt-2 inline-block">
              {t('addFirstBike')}
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {recentBookings.map(booking => (
              <div key={booking.id} className="flex items-center justify-between p-4 bg-surface rounded-lg border border-border">
                <div className="flex-1">
                  <p className="font-medium text-text">{booking.bikeTitle || t('bike')}</p>
                  <p className="text-sm text-muted">
                    {new Date(booking.pickupDate).toLocaleDateString()} - {new Date(booking.returnDate).toLocaleDateString()}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-text">
                    {formatCurrency(convert(booking.subtotalEUR || 0, 'EUR', currency), currency)}
                  </p>
                  <span className={`inline-flex px-3 py-1 text-xs font-medium rounded-full ${
                    booking.status?.toUpperCase() === 'PENDING' ? 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400' :
                    booking.status?.toUpperCase() === 'ACCEPTED' ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' :
                    booking.status?.toUpperCase() === 'COMPLETED' ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400' :
                    'bg-gray-100 text-gray-700 dark:bg-gray-900/30 dark:text-gray-400'
                  }`}>
                    {booking.status?.toUpperCase()}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Link
          href="/provider/bookings?status=pending"
          className="bg-gradient-to-br from-orange-500 to-red-500 rounded-xl p-6 text-white hover:shadow-lg transition-shadow"
        >
          <h3 className="text-xl font-bold mb-2">{t('reviewRequests')}</h3>
          <p className="text-white/90 text-sm mb-4">{t('reviewRequestsDesc')}</p>
          <div className="flex items-center gap-2">
            <span className="font-bold text-2xl">{stats.pending}</span>
            <span className="text-sm">{t('pendingCount')}</span>
          </div>
        </Link>

        <Link
          href="/provider/bikes"
          className="bg-gradient-to-br from-blue-500 to-cyan-500 rounded-xl p-6 text-white hover:shadow-lg transition-shadow"
        >
          <h3 className="text-xl font-bold mb-2">{t('manageBikesTitle')}</h3>
          <p className="text-white/90 text-sm mb-4">{t('manageBikesDesc')}</p>
          <div className="flex items-center gap-2">
            <span className="font-bold text-2xl">{bikes.length}</span>
            <span className="text-sm">{t('totalBikesCount')}</span>
          </div>
        </Link>

        <Link
          href="/provider/earnings"
          className="bg-gradient-to-br from-green-500 to-emerald-500 rounded-xl p-6 text-white hover:shadow-lg transition-shadow"
        >
          <h3 className="text-xl font-bold mb-2">{t('viewEarnings')}</h3>
          <p className="text-white/90 text-sm mb-4">{t('viewEarningsDesc')}</p>
          <div className="flex items-center gap-2">
            <span className="font-bold text-2xl">{formatCurrency(convert(stats.providerShare, 'EUR', currency), currency)}</span>
          </div>
        </Link>
      </div>
    </div>
  );
}
