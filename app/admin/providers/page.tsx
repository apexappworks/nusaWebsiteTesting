'use client';

export const dynamic = "force-dynamic";

import { useState } from 'react';
import { Search, CheckCircle, XCircle, Ban, Shield } from 'lucide-react';
import { useProviders } from '@/lib/hooks/useProviders';
import { approveProvider, rejectProvider, suspendProvider } from '@/app/actions/admin';
import { useAuth } from '@/lib/firebase/AuthProvider';
import ConfirmDialog from '@/components/admin/ConfirmDialog';

export default function ProvidersManagement() {
  const { user: currentUser } = useAuth();
  const { providers, loading, refetch } = useProviders();
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [showConfirm, setShowConfirm] = useState(false);
  const [confirmAction, setConfirmAction] = useState<{
    type: 'approve' | 'reject' | 'suspend';
    providerId: string;
    providerName: string;
  } | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [rejectReason, setRejectReason] = useState('');

  const filteredProviders = providers.filter(provider => {
    const matchesSearch = provider.businessName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         provider.ownerUserId?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filterStatus === 'all' ||
                         (filterStatus === 'active' && provider.verified && !provider.suspended) ||
                         (filterStatus === 'pending' && !provider.verified) ||
                         (filterStatus === 'suspended' && provider.suspended);
    return matchesSearch && matchesFilter;
  });

  const stats = {
    total: providers.length,
    active: providers.filter(p => p.verified && !p.suspended).length,
    pending: providers.filter(p => !p.verified).length,
    suspended: providers.filter(p => p.suspended).length,
  };

  const handleAction = async () => {
    if (!confirmAction || !currentUser) return;

    setIsProcessing(true);
    try {
      switch (confirmAction.type) {
        case 'approve':
          await approveProvider(currentUser.uid, confirmAction.providerId);
          break;
        case 'reject':
          await rejectProvider(currentUser.uid, confirmAction.providerId, rejectReason || 'No reason provided');
          break;
        case 'suspend':
          await suspendProvider(currentUser.uid, confirmAction.providerId, rejectReason || 'Policy violation');
          break;
      }
      await refetch();
      setShowConfirm(false);
      setConfirmAction(null);
      setRejectReason('');
    } catch (error) {
      console.error('Error performing action:', error);
      alert('Failed to perform action');
    } finally {
      setIsProcessing(false);
    }
  };

  const openConfirmDialog = (type: 'approve' | 'reject' | 'suspend', providerId: string, providerName: string) => {
    setConfirmAction({ type, providerId, providerName });
    setShowConfirm(true);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-ocean mx-auto mb-4"></div>
          <p className="text-muted">Loading providers...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-text">Provider Management</h1>
          <p className="text-muted mt-1">Manage rental businesses and verify their accounts</p>
        </div>
        <button
          onClick={() => refetch()}
          disabled={loading}
          className="px-4 py-2 bg-ocean text-white rounded-lg hover:bg-opacity-90 transition-colors disabled:opacity-50"
        >
          {loading ? 'Loading...' : 'Refresh'}
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-card border border-border rounded-xl p-6">
          <p className="text-sm text-muted">Total Providers</p>
          <p className="text-2xl font-bold text-text mt-1">{stats.total}</p>
        </div>
        <div className="bg-card border border-border rounded-xl p-6">
          <p className="text-sm text-muted">Active</p>
          <p className="text-2xl font-bold text-green-600 mt-1">{stats.active}</p>
        </div>
        <div className="bg-card border border-border rounded-xl p-6">
          <p className="text-sm text-muted">Pending Verification</p>
          <p className="text-2xl font-bold text-yellow-600 mt-1">{stats.pending}</p>
        </div>
        <div className="bg-card border border-border rounded-xl p-6">
          <p className="text-sm text-muted">Suspended</p>
          <p className="text-2xl font-bold text-red-600 mt-1">{stats.suspended}</p>
        </div>
      </div>

      {/* Search */}
      <div className="bg-card border border-border rounded-xl p-6">
        <div className="flex gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted" size={20} />
            <input
              type="text"
              placeholder="Search providers..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-3 bg-surface border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-ocean"
            />
          </div>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="px-4 py-3 bg-surface border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-ocean"
          >
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="pending">Pending</option>
            <option value="suspended">Suspended</option>
          </select>
        </div>
      </div>

      {/* Providers Table */}
      <div className="bg-card border border-border rounded-xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-surface border-b border-border">
              <tr>
                <th className="text-left py-4 px-6 text-sm font-medium text-muted">Provider</th>
                <th className="text-left py-4 px-6 text-sm font-medium text-muted">Owner ID</th>
                <th className="text-left py-4 px-6 text-sm font-medium text-muted">Status</th>
                <th className="text-left py-4 px-6 text-sm font-medium text-muted">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredProviders.length === 0 ? (
                <tr>
                  <td colSpan={4} className="py-8 text-center text-muted">
                    {searchTerm ? 'No providers found matching your search' : 'No providers yet'}
                  </td>
                </tr>
              ) : (
                filteredProviders.map((provider) => (
                  <tr key={provider.id} className="border-b border-border hover:bg-surface">
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium text-text">
                          {provider.businessName || 'Unnamed Provider'}
                        </span>
                        {provider.verified && (
                          <CheckCircle size={16} className="text-green-500" />
                        )}
                      </div>
                    </td>
                    <td className="py-4 px-6 text-sm text-muted">{provider.ownerUserId}</td>
                    <td className="py-4 px-6">
                      <span className={`inline-flex px-3 py-1 text-xs font-medium rounded-full ${
                        provider.verified && !provider.suspended
                          ? 'bg-green-100 text-green-700'
                          : provider.suspended
                          ? 'bg-red-100 text-red-700'
                          : 'bg-yellow-100 text-yellow-700'
                      }`}>
                        {provider.suspended ? 'Suspended' : provider.verified ? 'Active' : 'Pending'}
                      </span>
                    </td>
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-2">
                        {!provider.verified && !provider.suspended && (
                          <>
                            <button
                              onClick={() => openConfirmDialog('approve', provider.id, provider.businessName || provider.ownerUserId)}
                              className="p-2 hover:bg-green-50 rounded-lg group"
                              title="Approve Provider"
                            >
                              <CheckCircle size={18} className="text-muted group-hover:text-green-600" />
                            </button>
                            <button
                              onClick={() => openConfirmDialog('reject', provider.id, provider.businessName || provider.ownerUserId)}
                              className="p-2 hover:bg-red-50 rounded-lg group"
                              title="Reject Provider"
                            >
                              <XCircle size={18} className="text-muted group-hover:text-red-600" />
                            </button>
                          </>
                        )}
                        {provider.verified && !provider.suspended && (
                          <button
                            onClick={() => openConfirmDialog('suspend', provider.id, provider.businessName || provider.ownerUserId)}
                            className="p-2 hover:bg-red-50 rounded-lg group"
                            title="Suspend Provider"
                          >
                            <Ban size={18} className="text-muted group-hover:text-red-600" />
                          </button>
                        )}
                        {provider.suspended && (
                          <span className="text-xs text-red-600">Suspended</span>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Confirmation Dialog */}
      <ConfirmDialog
        isOpen={showConfirm}
        onClose={() => {
          setShowConfirm(false);
          setConfirmAction(null);
          setRejectReason('');
        }}
        onConfirm={handleAction}
        title={
          confirmAction?.type === 'approve' ? 'Approve Provider' :
          confirmAction?.type === 'reject' ? 'Reject Provider' :
          'Suspend Provider'
        }
        message={
          confirmAction?.type === 'approve'
            ? `Are you sure you want to approve ${confirmAction?.providerName}? They will be able to list motorcycles.`
            : confirmAction?.type === 'reject'
            ? `Are you sure you want to reject ${confirmAction?.providerName}? They will not be able to become a provider.`
            : `Are you sure you want to suspend ${confirmAction?.providerName}? Their listings will be hidden.`
        }
        confirmText={
          confirmAction?.type === 'approve' ? 'Approve' :
          confirmAction?.type === 'reject' ? 'Reject' :
          'Suspend'
        }
        variant={
          confirmAction?.type === 'approve' ? 'info' :
          confirmAction?.type === 'reject' ? 'danger' :
          'danger'
        }
        isLoading={isProcessing}
      />
    </div>
  );
}
