'use client';

import { useState, useEffect } from 'react';
import { 
  DollarSign, 
  Clock, 
  CheckCircle, 
  XCircle, 
  Search,
  RefreshCw,
  AlertCircle,
  ArrowUpRight,
  Loader2,
  Eye,
  Check,
  X
} from 'lucide-react';
import { db } from '@/config/config';
import { collection, query, orderBy, onSnapshot, doc, getDoc } from 'firebase/firestore';
import { approveProviderPayout, rejectProviderPayout, getAdminPayoutStats, generateMissingPayouts } from '@/app/actions/admin-payouts';

interface PayoutRequest {
  id: string;
  providerId: string;
  providerName?: string;
  providerEmail?: string;
  bookingId?: string;
  amount: number;
  currency: string;
  platformFee: number;
  providerShare: number;
  status: 'pending' | 'processing' | 'completed' | 'failed' | 'cancelled';
  payoutMethod: string;
  paypalPaymentId?: string;
  failureReason?: string;
  isManualRequest?: boolean;
  createdAt: Date;
  processedAt?: Date;
  completedAt?: Date;
}

interface PayoutStats {
  totalPending: number;
  totalProcessing: number;
  totalCompleted: number;
  pendingAmount: number;
  completedAmount: number;
}

export default function AdminPayoutsPage() {
  const [payouts, setPayouts] = useState<PayoutRequest[]>([]);
  const [stats, setStats] = useState<PayoutStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [processing, setProcessing] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [selectedPayout, setSelectedPayout] = useState<PayoutRequest | null>(null);
  const [generating, setGenerating] = useState(false);

  useEffect(() => {
    if (!db) {
      setLoading(false);
      return;
    }

    // Listen to payout transactions
    const payoutsRef = collection(db, 'payoutTransactions');
    const q = query(payoutsRef, orderBy('createdAt', 'desc'));

    const unsubscribe = onSnapshot(q, async (snapshot) => {
      const payoutsData: PayoutRequest[] = [];
      
      for (const docSnap of snapshot.docs) {
        const data = docSnap.data();
        
        // Fetch provider details
        let providerName = 'Unknown Provider';
        let providerEmail = '';
        
        if (data.providerId) {
          try {
            const providerDoc = await getDoc(doc(db, 'users', data.providerId));
            if (providerDoc.exists()) {
              const providerData = providerDoc.data();
              providerName = providerData.displayName || providerData.name || 'Unknown';
              providerEmail = providerData.email || '';
            }
          } catch (err) {
            console.error('Error fetching provider:', err);
          }
        }

        payoutsData.push({
          id: docSnap.id,
          providerId: data.providerId,
          providerName,
          providerEmail,
          bookingId: data.bookingId,
          amount: data.amount || 0,
          currency: data.currency || 'EUR',
          platformFee: data.platformFee || 0,
          providerShare: data.providerShare || 0,
          status: data.status || 'pending',
          payoutMethod: data.payoutMethod || 'paypal',
          paypalPaymentId: data.paypalPaymentId,
          failureReason: data.failureReason,
          isManualRequest: data.isManualRequest,
          createdAt: data.createdAt?.toDate() || new Date(),
          processedAt: data.processedAt?.toDate(),
          completedAt: data.completedAt?.toDate(),
        });
      }

      setPayouts(payoutsData);
      
      // Calculate stats
      const pending = payoutsData.filter(p => p.status === 'pending');
      const processing = payoutsData.filter(p => p.status === 'processing');
      const completed = payoutsData.filter(p => p.status === 'completed');
      
      setStats({
        totalPending: pending.length,
        totalProcessing: processing.length,
        totalCompleted: completed.length,
        pendingAmount: pending.reduce((sum, p) => sum + p.providerShare, 0),
        completedAmount: completed.reduce((sum, p) => sum + p.providerShare, 0),
      });
      
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const handleApprove = async (payoutId: string) => {
    setProcessing(payoutId);
    setError('');
    
    try {
      const result = await approveProviderPayout(payoutId);
      
      if (result.success) {
        setSuccess(`Payout approved and processed successfully!`);
        setTimeout(() => setSuccess(''), 5000);
      } else {
        setError(result.error || 'Failed to approve payout');
      }
    } catch (err: any) {
      setError(err.message || 'Failed to approve payout');
    } finally {
      setProcessing(null);
    }
  };

  const handleReject = async (payoutId: string, reason: string) => {
    setProcessing(payoutId);
    setError('');
    
    try {
      const result = await rejectProviderPayout(payoutId, reason);
      
      if (result.success) {
        setSuccess('Payout rejected successfully');
        setTimeout(() => setSuccess(''), 5000);
      } else {
        setError(result.error || 'Failed to reject payout');
      }
    } catch (err: any) {
      setError(err.message || 'Failed to reject payout');
    } finally {
      setProcessing(null);
      setSelectedPayout(null);
    }
  };

  const handleGenerateMissing = async () => {
    setGenerating(true);
    setError('');
    
    try {
      const result = await generateMissingPayouts();
      
      if (result.success) {
        setSuccess(`Generated ${result.created} payout(s). ${result.skipped} already existed.`);
        setTimeout(() => setSuccess(''), 5000);
      } else {
        setError(result.error || 'Failed to generate payouts');
      }
    } catch (err: any) {
      setError(err.message || 'Failed to generate payouts');
    } finally {
      setGenerating(false);
    }
  };

  const filteredPayouts = payouts.filter(payout => {
    const matchesSearch = 
      payout.providerName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      payout.providerEmail?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      payout.id.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === 'all' || payout.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  const getStatusBadge = (status: string) => {
    const styles: Record<string, string> = {
      pending: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400',
      processing: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
      completed: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
      failed: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
      cancelled: 'bg-gray-100 text-gray-700 dark:bg-gray-900/30 dark:text-gray-400',
    };
    return styles[status] || styles.pending;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="w-8 h-8 animate-spin text-ocean" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-text">Payout Management</h1>
          <p className="text-muted mt-1">Approve and manage provider payout requests</p>
        </div>
        <button
          onClick={handleGenerateMissing}
          disabled={generating}
          className="px-4 py-2 bg-ocean hover:bg-ocean/90 text-white rounded-lg font-medium flex items-center gap-2 disabled:opacity-50"
        >
          {generating ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Generating...
            </>
          ) : (
            <>
              <RefreshCw className="w-4 h-4" />
              Generate Missing Payouts
            </>
          )}
        </button>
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

      {/* Stats */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-card border border-border rounded-xl p-5">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-muted">Pending Approval</span>
              <Clock className="w-5 h-5 text-yellow-500" />
            </div>
            <p className="text-2xl font-bold text-yellow-600">{stats.totalPending}</p>
            <p className="text-sm text-muted mt-1">€{stats.pendingAmount.toFixed(2)} total</p>
          </div>
          
          <div className="bg-card border border-border rounded-xl p-5">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-muted">Processing</span>
              <RefreshCw className="w-5 h-5 text-blue-500" />
            </div>
            <p className="text-2xl font-bold text-blue-600">{stats.totalProcessing}</p>
            <p className="text-sm text-muted mt-1">Being transferred</p>
          </div>
          
          <div className="bg-card border border-border rounded-xl p-5">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-muted">Completed</span>
              <CheckCircle className="w-5 h-5 text-green-500" />
            </div>
            <p className="text-2xl font-bold text-green-600">{stats.totalCompleted}</p>
            <p className="text-sm text-muted mt-1">€{stats.completedAmount.toFixed(2)} paid</p>
          </div>
          
          <div className="bg-gradient-to-r from-ocean to-turquoise rounded-xl p-5 text-white">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm opacity-90">Total Payouts</span>
              <DollarSign className="w-5 h-5" />
            </div>
            <p className="text-2xl font-bold">{payouts.length}</p>
            <p className="text-sm opacity-90 mt-1">All time</p>
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted" />
          <input
            type="text"
            placeholder="Search by provider name or email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-surface border border-border rounded-lg text-text focus:ring-2 focus:ring-ocean"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-4 py-2 bg-surface border border-border rounded-lg text-text focus:ring-2 focus:ring-ocean"
        >
          <option value="all">All Status</option>
          <option value="pending">Pending</option>
          <option value="processing">Processing</option>
          <option value="completed">Completed</option>
          <option value="failed">Failed</option>
          <option value="cancelled">Cancelled</option>
        </select>
      </div>

      {/* Payouts Table */}
      <div className="bg-card border border-border rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-surface">
              <tr>
                <th className="text-left py-3 px-4 text-sm font-medium text-muted">Provider</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-muted">Amount</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-muted">Provider Share</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-muted">Status</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-muted">Date</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-muted">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredPayouts.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center">
                    <DollarSign className="w-12 h-12 text-muted mx-auto mb-4" />
                    <p className="text-lg font-medium text-text">No payouts found</p>
                    <p className="text-sm text-muted">Payout requests will appear here</p>
                  </td>
                </tr>
              ) : (
                filteredPayouts.map((payout) => (
                  <tr key={payout.id} className="border-t border-border hover:bg-surface/50">
                    <td className="py-4 px-4">
                      <div>
                        <p className="font-medium text-text">{payout.providerName}</p>
                        <p className="text-sm text-muted">{payout.providerEmail}</p>
                      </div>
                    </td>
                    <td className="py-4 px-4 text-text">
                      €{payout.amount.toFixed(2)}
                    </td>
                    <td className="py-4 px-4 font-medium text-green-600">
                      €{payout.providerShare.toFixed(2)}
                    </td>
                    <td className="py-4 px-4">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusBadge(payout.status)}`}>
                        {payout.status.charAt(0).toUpperCase() + payout.status.slice(1)}
                      </span>
                    </td>
                    <td className="py-4 px-4 text-sm text-muted">
                      {payout.createdAt.toLocaleDateString()}
                    </td>
                    <td className="py-4 px-4">
                      {payout.status === 'pending' && (
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => handleApprove(payout.id)}
                            disabled={processing === payout.id}
                            className="p-2 bg-green-100 hover:bg-green-200 dark:bg-green-900/30 dark:hover:bg-green-900/50 text-green-700 dark:text-green-400 rounded-lg disabled:opacity-50"
                            title="Approve"
                          >
                            {processing === payout.id ? (
                              <Loader2 className="w-4 h-4 animate-spin" />
                            ) : (
                              <Check className="w-4 h-4" />
                            )}
                          </button>
                          <button
                            onClick={() => setSelectedPayout(payout)}
                            disabled={processing === payout.id}
                            className="p-2 bg-red-100 hover:bg-red-200 dark:bg-red-900/30 dark:hover:bg-red-900/50 text-red-700 dark:text-red-400 rounded-lg disabled:opacity-50"
                            title="Reject"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      )}
                      {payout.status === 'completed' && (
                        <span className="text-sm text-green-600">✓ Paid</span>
                      )}
                      {payout.status === 'failed' && (
                        <span className="text-sm text-red-600" title={payout.failureReason}>
                          Failed
                        </span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Reject Modal */}
      {selectedPayout && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-card border border-border rounded-2xl max-w-md w-full p-6">
            <h3 className="text-xl font-bold text-text mb-4">Reject Payout</h3>
            <p className="text-muted mb-4">
              Are you sure you want to reject this payout of €{selectedPayout.providerShare.toFixed(2)} to {selectedPayout.providerName}?
            </p>
            <div className="mb-4">
              <label className="block text-sm font-medium text-text mb-2">
                Reason (optional)
              </label>
              <textarea
                id="rejectReason"
                rows={3}
                placeholder="Enter reason for rejection..."
                className="w-full px-4 py-2 bg-surface border border-border rounded-lg text-text focus:ring-2 focus:ring-ocean"
              />
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => setSelectedPayout(null)}
                className="flex-1 px-4 py-3 bg-surface hover:bg-hover text-text rounded-lg font-medium"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  const reason = (document.getElementById('rejectReason') as HTMLTextAreaElement)?.value || 'Rejected by admin';
                  handleReject(selectedPayout.id, reason);
                }}
                disabled={processing === selectedPayout.id}
                className="flex-1 px-4 py-3 bg-red-600 hover:bg-red-700 text-white rounded-lg font-medium flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {processing === selectedPayout.id ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Rejecting...
                  </>
                ) : (
                  'Reject Payout'
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
