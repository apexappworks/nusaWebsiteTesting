'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/lib/firebase/AuthProvider';
import { useRouter } from 'next/navigation';
import { useLocale } from 'next-intl';
import Link from 'next/link';
import {
  ArrowUpRight,
  ArrowDownRight,
  Clock,
  CheckCircle,
  XCircle,
  Loader2,
  DollarSign,
  Settings,
  RefreshCw,
  AlertCircle,
} from 'lucide-react';
import {
  getProviderPayoutHistory,
  getProviderPayoutSummary,
  requestManualPayout,
  isPayoutSystemInSandboxMode,
} from '@/app/actions/payouts';
import { PayoutTransaction, PayoutSummary } from '@/lib/types/payout';

export default function PayoutsPage() {
  const { user } = useAuth();
  const router = useRouter();
  const locale = useLocale();
  
  const [loading, setLoading] = useState(true);
  const [transactions, setTransactions] = useState<PayoutTransaction[]>([]);
  const [summary, setSummary] = useState<PayoutSummary | null>(null);
  const [isTestMode, setIsTestMode] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [requesting, setRequesting] = useState(false);
  const [withdrawAmount, setWithdrawAmount] = useState('');
  const [showWithdrawModal, setShowWithdrawModal] = useState(false);

  useEffect(() => {
    if (!user) {
      router.push(`/${locale}/login`);
      return;
    }
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, locale, router]);

  const loadData = async () => {
    if (!user) return;
    
    setLoading(true);
    try {
      const [historyResult, summaryResult, testMode] = await Promise.all([
        getProviderPayoutHistory(user.uid),
        getProviderPayoutSummary(user.uid),
        isPayoutSystemInSandboxMode(),
      ]);

      if (historyResult.success && historyResult.transactions) {
        setTransactions(historyResult.transactions);
      }
      if (summaryResult.success && summaryResult.summary) {
        setSummary(summaryResult.summary);
      }
      setIsTestMode(testMode);
    } catch (err: any) {
      setError(err.message || 'Failed to load payout history');
    } finally {
      setLoading(false);
    }
  };

  const handleRequestPayout = async () => {
    if (!user || !withdrawAmount) return;
    
    const amount = parseFloat(withdrawAmount);
    if (isNaN(amount) || amount <= 0) {
      setError('Please enter a valid amount');
      return;
    }

    setRequesting(true);
    setError('');
    
    try {
      const result = await requestManualPayout(user.uid, amount);
      
      if (result.success) {
        setSuccess(`Payout of €${amount.toFixed(2)} requested successfully!`);
        setShowWithdrawModal(false);
        setWithdrawAmount('');
        await loadData(); // Refresh data
        setTimeout(() => setSuccess(''), 5000);
      } else {
        setError(result.error || 'Failed to request payout');
      }
    } catch (err: any) {
      setError(err.message || 'Failed to request payout');
    } finally {
      setRequesting(false);
    }
  };

  const getStatusIcon = (status: PayoutTransaction['status']) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="w-5 h-5 text-green-600" />;
      case 'processing':
      case 'pending':
        return <Clock className="w-5 h-5 text-yellow-600" />;
      case 'failed':
      case 'cancelled':
        return <XCircle className="w-5 h-5 text-red-600" />;
      default:
        return <Clock className="w-5 h-5 text-gray-400" />;
    }
  };

  const getStatusBadge = (status: PayoutTransaction['status']) => {
    const baseClasses = 'px-2 py-1 rounded-full text-xs font-medium';
    switch (status) {
      case 'completed':
        return `${baseClasses} bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400`;
      case 'processing':
        return `${baseClasses} bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400`;
      case 'pending':
        return `${baseClasses} bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400`;
      case 'failed':
        return `${baseClasses} bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400`;
      case 'cancelled':
        return `${baseClasses} bg-gray-100 text-gray-700 dark:bg-gray-900/30 dark:text-gray-400`;
      default:
        return `${baseClasses} bg-gray-100 text-gray-700`;
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="w-8 h-8 animate-spin text-ocean" />
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-text">Payouts</h1>
          <p className="text-muted mt-1">View your payout history and request withdrawals</p>
        </div>
        <div className="flex items-center gap-3">
          {isTestMode && (
            <span className="px-3 py-1 bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400 text-sm font-medium rounded-full">
              TEST MODE
            </span>
          )}
          <Link
            href={`/${locale}/provider/settings/payout`}
            className="px-4 py-2 bg-surface border border-border rounded-lg text-text hover:bg-hover flex items-center gap-2"
          >
            <Settings className="w-4 h-4" />
            Settings
          </Link>
        </div>
      </div>

      {/* Alerts */}
      {error && (
        <div className="p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
          <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
        </div>
      )}

      {success && (
        <div className="p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg flex items-start gap-3">
          <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
          <p className="text-sm text-green-600 dark:text-green-400">{success}</p>
        </div>
      )}

      {/* Summary Cards */}
      {summary && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-card border border-border rounded-xl p-5">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-muted">Total Earnings</span>
              <ArrowUpRight className="w-4 h-4 text-green-500" />
            </div>
            <p className="text-2xl font-bold text-text">€{summary.totalEarnings.toFixed(2)}</p>
            <p className="text-xs text-muted mt-1">Your 85% share</p>
          </div>
          
          <div className="bg-card border border-border rounded-xl p-5">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-muted">Paid Out</span>
              <CheckCircle className="w-4 h-4 text-green-500" />
            </div>
            <p className="text-2xl font-bold text-green-600">€{summary.totalPaidOut.toFixed(2)}</p>
            <p className="text-xs text-muted mt-1">Successfully transferred</p>
          </div>
          
          <div className="bg-card border border-border rounded-xl p-5">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-muted">Pending</span>
              <Clock className="w-4 h-4 text-yellow-500" />
            </div>
            <p className="text-2xl font-bold text-yellow-600">€{summary.pendingPayout.toFixed(2)}</p>
            <p className="text-xs text-muted mt-1">Processing</p>
          </div>
          
          <div className="bg-gradient-to-r from-ocean to-turquoise rounded-xl p-5 text-white">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm opacity-90">Available</span>
              <DollarSign className="w-4 h-4" />
            </div>
            <p className="text-2xl font-bold">€{summary.availableForPayout.toFixed(2)}</p>
            <button
              onClick={() => setShowWithdrawModal(true)}
              disabled={summary.availableForPayout < 10}
              className="mt-2 px-3 py-1 bg-white/20 hover:bg-white/30 rounded text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Request Payout
            </button>
          </div>
        </div>
      )}

      {/* Transaction History */}
      <div className="bg-card border border-border rounded-xl">
        <div className="p-5 border-b border-border flex items-center justify-between">
          <h2 className="text-lg font-semibold text-text">Transaction History</h2>
          <button
            onClick={loadData}
            className="p-2 hover:bg-hover rounded-lg transition-colors"
          >
            <RefreshCw className="w-4 h-4 text-muted" />
          </button>
        </div>
        
        {transactions.length === 0 ? (
          <div className="p-12 text-center">
            <DollarSign className="w-12 h-12 text-muted mx-auto mb-4" />
            <h3 className="text-lg font-medium text-text mb-2">No payouts yet</h3>
            <p className="text-muted text-sm">
              Your payout history will appear here once you complete bookings.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-surface">
                <tr>
                  <th className="text-left py-3 px-5 text-sm font-medium text-muted">Date</th>
                  <th className="text-left py-3 px-5 text-sm font-medium text-muted">Description</th>
                  <th className="text-left py-3 px-5 text-sm font-medium text-muted">Amount</th>
                  <th className="text-left py-3 px-5 text-sm font-medium text-muted">Your Share</th>
                  <th className="text-left py-3 px-5 text-sm font-medium text-muted">Status</th>
                </tr>
              </thead>
              <tbody>
                {transactions.map((tx) => (
                  <tr key={tx.id} className="border-t border-border hover:bg-surface/50">
                    <td className="py-4 px-5 text-sm text-text">
                      {new Date(tx.createdAt).toLocaleDateString()}
                    </td>
                    <td className="py-4 px-5 text-sm text-muted">
                      {tx.bookingId ? `Booking #${tx.bookingId.slice(0, 8)}` : 'Manual payout'}
                    </td>
                    <td className="py-4 px-5 text-sm text-text">
                      €{tx.amount.toFixed(2)}
                    </td>
                    <td className="py-4 px-5 text-sm font-medium text-green-600">
                      €{tx.providerShare.toFixed(2)}
                    </td>
                    <td className="py-4 px-5">
                      <div className="flex items-center gap-2">
                        {getStatusIcon(tx.status)}
                        <span className={getStatusBadge(tx.status)}>
                          {tx.status.charAt(0).toUpperCase() + tx.status.slice(1)}
                        </span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Withdraw Modal */}
      {showWithdrawModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-card border border-border rounded-2xl max-w-md w-full p-6">
            <h3 className="text-xl font-bold text-text mb-4">Request Payout</h3>
            
            <div className="mb-4">
              <label className="block text-sm font-medium text-text mb-2">
                Amount (EUR)
              </label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-muted">€</span>
                <input
                  type="number"
                  min="10"
                  max={summary?.availableForPayout || 0}
                  step="0.01"
                  value={withdrawAmount}
                  onChange={(e) => setWithdrawAmount(e.target.value)}
                  placeholder="0.00"
                  className="w-full pl-8 pr-4 py-3 rounded-lg border border-border bg-surface text-text focus:ring-2 focus:ring-ocean"
                />
              </div>
              <p className="text-xs text-muted mt-1">
                Available: €{summary?.availableForPayout.toFixed(2) || '0.00'}
              </p>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setShowWithdrawModal(false)}
                className="flex-1 px-4 py-3 bg-surface hover:bg-hover text-text rounded-lg font-medium"
              >
                Cancel
              </button>
              <button
                onClick={handleRequestPayout}
                disabled={requesting || !withdrawAmount}
                className="flex-1 px-4 py-3 bg-ocean hover:bg-ocean/90 text-white rounded-lg font-medium flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {requesting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Processing...
                  </>
                ) : (
                  'Request Payout'
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
