'use client';

export const dynamic = "force-dynamic";

import { useState } from 'react';
import { Search, CheckCircle, XCircle, Ban, Trash2 } from 'lucide-react';
import { useAdminBikes, AdminBikeData } from '@/lib/hooks/useAdminBikes';
import { approveBike, rejectBike, disableBike, deleteBike } from '@/app/actions/admin';
import { useAuth } from '@/lib/firebase/AuthProvider';
import ConfirmDialog from '@/components/admin/ConfirmDialog';

export default function MotorcyclesManagement() {
  const { user: currentUser } = useAuth();
  const { bikes, loading, refetch } = useAdminBikes();
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [showConfirm, setShowConfirm] = useState(false);
  const [confirmAction, setConfirmAction] = useState<{
    type: 'approve' | 'reject' | 'disable' | 'delete';
    bikeId: string;
    bikeTitle: string;
  } | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [reason, setReason] = useState('');

  const filteredBikes = bikes.filter((bike: AdminBikeData) => {
    const matchesSearch = bike.title?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filterStatus === 'all' ||
                       (filterStatus === 'active' && bike.active && !bike.rejected) ||
                       (filterStatus === 'pending' && !bike.active && !bike.approved && !bike.rejected) ||
                       (filterStatus === 'rejected' && bike.rejected) ||
                       (filterStatus === 'inactive' && !bike.active && !bike.rejected);
    return matchesSearch && matchesFilter;
  });

  const stats = {
    total: bikes.length,
    active: bikes.filter((b: AdminBikeData) => b.active && !b.rejected).length,
    pending: bikes.filter((b: AdminBikeData) => !b.active && !b.approved && !b.rejected).length,
    rejected: bikes.filter((b: AdminBikeData) => b.rejected).length,
    inactive: bikes.filter((b: AdminBikeData) => !b.active && !b.rejected).length,
  };

  const handleAction = async () => {
    if (!confirmAction || !currentUser) return;

    setIsProcessing(true);
    try {
      switch (confirmAction.type) {
        case 'approve':
          await approveBike(currentUser.uid, confirmAction.bikeId);
          break;
        case 'reject':
          await rejectBike(currentUser.uid, confirmAction.bikeId, reason || 'Does not meet standards');
          break;
        case 'disable':
          await disableBike(currentUser.uid, confirmAction.bikeId, reason || 'Maintenance required');
          break;
        case 'delete':
          await deleteBike(currentUser.uid, confirmAction.bikeId);
          break;
      }
      await refetch();
      setShowConfirm(false);
      setConfirmAction(null);
      setReason('');
    } catch (error) {
      console.error('Error performing action:', error);
      alert('Failed to perform action');
    } finally {
      setIsProcessing(false);
    }
  };

  const openConfirmDialog = (type: 'approve' | 'reject' | 'disable' | 'delete', bikeId: string, bikeTitle: string) => {
    setConfirmAction({ type, bikeId, bikeTitle });
    setShowConfirm(true);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-ocean mx-auto mb-4"></div>
          <p className="text-muted">Loading motorcycles...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-text">Motorcycle Listings</h1>
        <p className="text-muted mt-1">Manage all motorcycle listings across providers</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
        <div className="bg-card border border-border rounded-xl p-6">
          <p className="text-sm text-muted">Total Motorcycles</p>
          <p className="text-2xl font-bold text-text mt-1">{stats.total}</p>
        </div>
        <div className="bg-card border border-border rounded-xl p-6">
          <p className="text-sm text-muted">Active Listings</p>
          <p className="text-2xl font-bold text-green-600 mt-1">{stats.active}</p>
        </div>
        <div className="bg-card border border-border rounded-xl p-6">
          <p className="text-sm text-muted">Pending Approval</p>
          <p className="text-2xl font-bold text-yellow-600 mt-1">{stats.pending}</p>
        </div>
        <div className="bg-card border border-border rounded-xl p-6">
          <p className="text-sm text-muted">Rejected</p>
          <p className="text-2xl font-bold text-red-600 mt-1">{stats.rejected}</p>
        </div>
        <div className="bg-card border border-border rounded-xl p-6">
          <p className="text-sm text-muted">Inactive</p>
          <p className="text-2xl font-bold text-orange-600 mt-1">{stats.inactive}</p>
        </div>
      </div>

      {/* Search */}
      <div className="bg-card border border-border rounded-xl p-6">
        <div className="flex gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted" size={20} />
            <input
              type="text"
              placeholder="Search motorcycles..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-3 bg-surface border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-ocean"
            />
          </div>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="px-4 py-3 bg-surface border border-border rounded-lg"
          >
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="pending">Pending</option>
            <option value="rejected">Rejected</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>
      </div>

      {/* Motorcycles Table */}
      <div className="bg-card border border-border rounded-xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-surface border-b border-border">
              <tr>
                <th className="text-left py-4 px-6 text-sm font-medium text-muted">Motorcycle</th>
                <th className="text-left py-4 px-6 text-sm font-medium text-muted">Type</th>
                <th className="text-left py-4 px-6 text-sm font-medium text-muted">Price/Day</th>
                <th className="text-left py-4 px-6 text-sm font-medium text-muted">Status</th>
                <th className="text-left py-4 px-6 text-sm font-medium text-muted">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredBikes.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-muted">
                    {searchTerm ? 'No motorcycles found matching your search' : 'No motorcycles yet'}
                  </td>
                </tr>
              ) : (
                filteredBikes.map((bike: AdminBikeData) => (
                  <tr key={bike.id} className="border-b border-border hover:bg-surface">
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium text-text">
                          {bike.title || 'Untitled Bike'}
                        </span>
                      </div>
                    </td>
                    <td className="py-4 px-6 text-sm text-muted">{bike.type || 'N/A'}</td>
                    <td className="py-4 px-6 text-sm font-semibold text-text">
                      €{bike.dailyPriceEUR || 0}
                    </td>
                    <td className="py-4 px-6">
                      <span className={`inline-flex px-3 py-1 text-xs font-medium rounded-full ${
                        bike.active && !bike.rejected
                          ? 'bg-green-100 text-green-700'
                          : bike.rejected
                          ? 'bg-red-100 text-red-700'
                          : !bike.active && !bike.rejected
                          ? 'bg-orange-100 text-orange-700'
                          : 'bg-yellow-100 text-yellow-700'
                      }`}>
                        {bike.rejected ? 'Rejected' : bike.active ? 'Active' : !bike.active && !bike.rejected ? 'Inactive' : 'Pending'}
                      </span>
                    </td>
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-2">
                        {!bike.active && !bike.approved && !bike.rejected && (
                          <>
                            <button
                              onClick={() => openConfirmDialog('approve', bike.id, bike.title || 'bike')}
                              className="p-2 hover:bg-green-50 rounded-lg group"
                              title="Approve Listing"
                            >
                              <CheckCircle size={18} className="text-muted group-hover:text-green-600" />
                            </button>
                            <button
                              onClick={() => openConfirmDialog('reject', bike.id, bike.title || 'bike')}
                              className="p-2 hover:bg-red-50 rounded-lg group"
                              title="Reject Listing"
                            >
                              <XCircle size={18} className="text-muted group-hover:text-red-600" />
                            </button>
                          </>
                        )}
                        {bike.active && !bike.rejected && (
                          <button
                            onClick={() => openConfirmDialog('disable', bike.id, bike.title || 'bike')}
                            className="p-2 hover:bg-orange-50 rounded-lg group"
                            title="Disable Listing"
                          >
                            <Ban size={18} className="text-muted group-hover:text-orange-600" />
                          </button>
                        )}
                        {bike.rejected && (
                          <button
                            onClick={() => openConfirmDialog('approve', bike.id, bike.title || 'bike')}
                            className="p-2 hover:bg-green-50 rounded-lg group"
                            title="Approve Listing"
                          >
                            <CheckCircle size={18} className="text-muted group-hover:text-green-600" />
                          </button>
                        )}
                        <button
                          onClick={() => openConfirmDialog('delete', bike.id, bike.title || 'bike')}
                          className="p-2 hover:bg-red-50 rounded-lg group"
                          title="Delete Listing"
                        >
                          <Trash2 size={18} className="text-muted group-hover:text-red-600" />
                        </button>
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
          setReason('');
        }}
        onConfirm={handleAction}
        title={
          confirmAction?.type === 'approve' ? 'Approve Listing' :
          confirmAction?.type === 'reject' ? 'Reject Listing' :
          confirmAction?.type === 'disable' ? 'Disable Listing' :
          'Delete Listing'
        }
        message={
          confirmAction?.type === 'approve'
            ? `Are you sure you want to approve ${confirmAction?.bikeTitle}? It will be visible to users.`
            : confirmAction?.type === 'reject'
            ? `Are you sure you want to reject ${confirmAction?.bikeTitle}? The provider will be notified.`
            : confirmAction?.type === 'disable'
            ? `Are you sure you want to disable ${confirmAction?.bikeTitle}? It will be hidden from users.`
            : `Are you sure you want to permanently delete ${confirmAction?.bikeTitle}? This cannot be undone.`
        }
        confirmText={
          confirmAction?.type === 'approve' ? 'Approve' :
          confirmAction?.type === 'reject' ? 'Reject' :
          confirmAction?.type === 'disable' ? 'Disable' :
          'Delete'
        }
        variant={
          confirmAction?.type === 'approve' ? 'info' :
          'danger'
        }
        isLoading={isProcessing}
      />
    </div>
  );
}
