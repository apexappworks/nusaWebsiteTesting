'use client';

export const dynamic = "force-dynamic";

import { useEffect, useState } from 'react';
import { useAuth } from '@/lib/firebase/AuthProvider';
import { useTranslations } from 'next-intl';
import { DollarSign, TrendingUp, Calendar, Clock, Eye, CheckCircle, XCircle, Loader2 } from 'lucide-react';
import { getProviderEarnings, EarningsSummary, EarningTransaction } from '@/app/actions/earnings';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '@/config/config.js';
import Image from 'next/image';

export default function EarningsPage() {
  const t = useTranslations('provider.earnings');
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [summary, setSummary] = useState<EarningsSummary | null>(null);
  const [transactions, setTransactions] = useState<EarningTransaction[]>([]);
  const [selectedTransaction, setSelectedTransaction] = useState<EarningTransaction | null>(null);

  useEffect(() => {
    async function fetchEarnings() {
      if (!user) return;

      try {
        // Get provider ID from user document
        const userDoc = await getDoc(doc(db, 'users', user.uid));
        const providerId = userDoc.data()?.providerId || user.uid;

        const result = await getProviderEarnings(providerId);
        
        if (result.success && result.summary) {
          setSummary(result.summary);
          setTransactions(result.transactions || []);
        }
      } catch (error) {
        console.error('Error fetching earnings:', error);
      } finally {
        setLoading(false);
      }
    }

    fetchEarnings();
  }, [user]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="animate-spin h-12 w-12 text-ocean" />
      </div>
    );
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'EUR',
    }).format(amount);
  };

  const getStatusBadge = (status: string) => {
    const statusLower = status.toLowerCase();
    if (statusLower === 'completed') {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400">
          <CheckCircle size={12} />
          {t('completed')}
        </span>
      );
    }
    if (statusLower === 'accepted' || statusLower === 'confirmed') {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400">
          <Clock size={12} />
          {t('active')}
        </span>
      );
    }
    if (statusLower === 'pending') {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400">
          <Clock size={12} />
          {t('pending')}
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400">
        <XCircle size={12} />
        {status}
      </span>
    );
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-text">{t('title')}</h1>
        <p className="text-muted mt-2">{t('subtitle')}</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-card border border-border rounded-xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-medium text-muted">{t('totalEarnings')}</h3>
            <DollarSign className="text-ocean" size={24} />
          </div>
          <p className="text-3xl font-bold text-text">{formatCurrency(summary?.totalEarningsEUR || 0)}</p>
          <p className="text-sm text-muted mt-2">{t('allTime')}</p>
        </div>

        <div className="bg-card border border-border rounded-xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-medium text-muted">{t('thisMonth')}</h3>
            <Calendar className="text-ocean" size={24} />
          </div>
          <p className="text-3xl font-bold text-text">{formatCurrency(summary?.thisMonthEUR || 0)}</p>
          <p className="text-sm text-muted mt-2">{summary?.completedBookings || 0} {t('completedBookings')}</p>
        </div>

        <div className="bg-card border border-border rounded-xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-medium text-muted">{t('pending')}</h3>
            <Clock className="text-ocean" size={24} />
          </div>
          <p className="text-3xl font-bold text-text">{formatCurrency(summary?.pendingPayoutEUR || 0)}</p>
          <p className="text-sm text-muted mt-2">{t('pendingDesc')}</p>
        </div>
      </div>

      {/* Earnings History */}
      <div className="bg-card border border-border rounded-xl p-6">
        <h2 className="text-xl font-bold text-text mb-4">{t('history')}</h2>
        
        {transactions.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-muted">{t('noEarnings')}</p>
          </div>
        ) : (
          <div className="space-y-4">
            {transactions.map((transaction) => (
              <div
                key={transaction.id}
                className="flex items-center gap-4 p-4 bg-surface rounded-lg hover:bg-hover transition-colors cursor-pointer"
                onClick={() => setSelectedTransaction(transaction)}
              >
                {transaction.bikeImage && (
                  <div className="relative w-16 h-16 rounded-lg overflow-hidden flex-shrink-0">
                    <Image
                      src={transaction.bikeImage}
                      alt={transaction.bikeTitle}
                      fill
                      className="object-cover"
                    />
                  </div>
                )}
                
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-text truncate">{transaction.bikeTitle}</h3>
                  <p className="text-sm text-muted">
                    {new Date(transaction.pickupDate).toLocaleDateString()} - {new Date(transaction.returnDate).toLocaleDateString()}
                  </p>
                  <p className="text-xs text-muted">{transaction.days} {t('days')}</p>
                </div>

                <div className="text-right">
                  <p className="font-bold text-text">{formatCurrency(transaction.providerShareEUR)}</p>
                  <p className="text-xs text-muted">{t('yourShare')}</p>
                </div>

                <div className="flex items-center gap-2">
                  {getStatusBadge(transaction.status)}
                  <Eye size={16} className="text-muted" />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Transaction Detail Modal */}
      {selectedTransaction && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={() => setSelectedTransaction(null)}>
          <div className="bg-card border border-border rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="p-6 space-y-6">
              <div className="flex items-start justify-between">
                <div>
                  <h2 className="text-2xl font-bold text-text">{t('transactionDetails')}</h2>
                  <p className="text-sm text-muted mt-1">Booking ID: {selectedTransaction.bookingId}</p>
                </div>
                <button
                  onClick={() => setSelectedTransaction(null)}
                  className="text-muted hover:text-text"
                >
                  <XCircle size={24} />
                </button>
              </div>

              {selectedTransaction.bikeImage && (
                <div className="relative w-full h-48 rounded-lg overflow-hidden">
                  <Image
                    src={selectedTransaction.bikeImage}
                    alt={selectedTransaction.bikeTitle}
                    fill
                    className="object-cover"
                  />
                </div>
              )}

              <div className="space-y-4">
                <div>
                  <h3 className="font-semibold text-text mb-2">{t('bikeDetails')}</h3>
                  <p className="text-text">{selectedTransaction.bikeTitle}</p>
                </div>

                <div>
                  <h3 className="font-semibold text-text mb-2">{t('rentalPeriod')}</h3>
                  <p className="text-muted">
                    {new Date(selectedTransaction.pickupDate).toLocaleDateString()} - {new Date(selectedTransaction.returnDate).toLocaleDateString()}
                  </p>
                  <p className="text-sm text-muted">{selectedTransaction.days} {t('days')}</p>
                </div>

                <div>
                  <h3 className="font-semibold text-text mb-2">{t('paymentBreakdown')}</h3>
                  <div className="space-y-2 bg-surface rounded-lg p-4">
                    <div className="flex justify-between">
                      <span className="text-muted">{t('subtotal')}</span>
                      <span className="text-text">{formatCurrency(selectedTransaction.subtotalEUR)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted">{t('platformFee')}</span>
                      <span className="text-red-600">-{formatCurrency(selectedTransaction.platformFeeEUR)}</span>
                    </div>
                    <div className="border-t border-border pt-2 flex justify-between font-bold">
                      <span className="text-text">{t('yourEarnings')}</span>
                      <span className="text-green-600">{formatCurrency(selectedTransaction.providerShareEUR)}</span>
                    </div>
                  </div>
                </div>

                <div>
                  <h3 className="font-semibold text-text mb-2">{t('status')}</h3>
                  {getStatusBadge(selectedTransaction.status)}
                </div>

                {selectedTransaction.completedAt && (
                  <div>
                    <h3 className="font-semibold text-text mb-2">{t('completedAt')}</h3>
                    <p className="text-muted">{selectedTransaction.completedAt.toLocaleString()}</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
