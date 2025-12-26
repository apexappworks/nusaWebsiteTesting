'use client';

export const dynamic = "force-dynamic";

import { useState } from 'react';
import { Search, Ban, DollarSign } from 'lucide-react';
import { useBookings } from '@/lib/hooks/useBookings';
import { cancelBookingAdmin, refundBooking } from '@/app/actions/admin';
import { useAuth } from '@/lib/firebase/AuthProvider';
import ConfirmDialog from '@/components/admin/ConfirmDialog';

export default function BookingsManagement() {
  const { user: currentUser } = useAuth();
  const { bookings, loading, refetch } = useBookings();
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [showConfirm, setShowConfirm] = useState(false);
  const [confirmAction, setConfirmAction] = useState<{
    type: 'cancel' | 'refund';
    bookingId: string;
    bookingTitle: string;
  } | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [refundAmount, setRefundAmount] = useState(0);

  const filteredBookings = bookings.filter(booking => {
    const matchesSearch = booking.id.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filterStatus === 'all' || booking.status === filterStatus;
    return matchesSearch && matchesFilter;
  });

  const stats = {
    total: bookings.length,
    active: bookings.filter(b => b.status === 'accepted' || b.status === 'pending').length,
    confirmed: bookings.filter(b => b.status === 'accepted').length,
    pending: bookings.filter(b => b.status === 'pending').length,
    completed: bookings.filter(b => b.status === 'completed').length,
  };

  const handleAction = async () => {
    if (!confirmAction || !currentUser) return;

    setIsProcessing(true);
    try {
      if (confirmAction.type === 'cancel') {
        await cancelBookingAdmin(currentUser.uid, confirmAction.bookingId, 'Admin cancellation');
      } else if (confirmAction.type === 'refund') {
        await refundBooking(currentUser.uid, confirmAction.bookingId, refundAmount, 'full');
      }
      await refetch();
      setShowConfirm(false);
      setConfirmAction(null);
      setRefundAmount(0);
    } catch (error) {
      console.error('Error performing action:', error);
      alert('Failed to perform action');
    } finally {
      setIsProcessing(false);
    }
  };

  const openConfirmDialog = (type: 'cancel' | 'refund', bookingId: string, bookingTitle: string, amount?: number) => {
    setConfirmAction({ type, bookingId, bookingTitle });
    if (amount) setRefundAmount(amount);
    setShowConfirm(true);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-ocean mx-auto mb-4"></div>
          <p className="text-muted">Loading bookings...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-text">Booking Management</h1>
        <p className="text-muted mt-1">View and manage all platform bookings</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
        <div className="bg-card border border-border rounded-xl p-6">
          <p className="text-sm text-muted">Total Bookings</p>
          <p className="text-2xl font-bold text-text mt-1">{stats.total}</p>
        </div>
        <div className="bg-card border border-border rounded-xl p-6">
          <p className="text-sm text-muted">Active</p>
          <p className="text-2xl font-bold text-blue-600 mt-1">{stats.active}</p>
        </div>
        <div className="bg-card border border-border rounded-xl p-6">
          <p className="text-sm text-muted">Confirmed</p>
          <p className="text-2xl font-bold text-green-600 mt-1">{stats.confirmed}</p>
        </div>
        <div className="bg-card border border-border rounded-xl p-6">
          <p className="text-sm text-muted">Pending</p>
          <p className="text-2xl font-bold text-yellow-600 mt-1">{stats.pending}</p>
        </div>
        <div className="bg-card border border-border rounded-xl p-6">
          <p className="text-sm text-muted">Cancelled</p>
          <p className="text-2xl font-bold text-red-600 mt-1">390</p>
        </div>
      </div>

      {/* Search and Filter */}
      <div className="bg-card border border-border rounded-xl p-6">
        <div className="flex gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted" size={20} />
            <input
              type="text"
              placeholder="Search by booking ID or user..."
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
            <option value="pending">Pending</option>
            <option value="confirmed">Confirmed</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>
      </div>

      {/* Bookings Table */}
      <div className="bg-card border border-border rounded-xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-surface border-b border-border">
              <tr>
                <th className="text-left py-4 px-6 text-sm font-medium text-muted">Booking ID</th>
                <th className="text-left py-4 px-6 text-sm font-medium text-muted">Motorcycle</th>
                <th className="text-left py-4 px-6 text-sm font-medium text-muted">Duration</th>
                <th className="text-left py-4 px-6 text-sm font-medium text-muted">Total</th>
                <th className="text-left py-4 px-6 text-sm font-medium text-muted">Status</th>
                <th className="text-left py-4 px-6 text-sm font-medium text-muted">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredBookings.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-muted">
                    {searchTerm ? 'No bookings found matching your search' : 'No bookings yet'}
                  </td>
                </tr>
              ) : (
                filteredBookings.map((booking) => (
                  <tr key={booking.id} className="border-b border-border hover:bg-surface">
                    <td className="py-4 px-6 text-sm font-medium text-text">{booking.id}</td>
                    <td className="py-4 px-6 text-sm text-muted">{booking.bikeTitle || 'N/A'}</td>
                    <td className="py-4 px-6">
                      <div className="text-sm">
                        <p className="text-text">{booking.days} days</p>
                        <p className="text-xs text-muted">{booking.pickupDate} → {booking.returnDate}</p>
                      </div>
                    </td>
                    <td className="py-4 px-6 text-sm font-semibold text-text">
                      {booking.currency || '€'}{booking.total?.toFixed(2) || '0.00'}
                    </td>
                    <td className="py-4 px-6">
                      <span className={`inline-flex px-3 py-1 text-xs font-medium rounded-full ${
                        booking.status === 'accepted' ? 'bg-green-100 text-green-700' :
                        booking.status === 'pending' ? 'bg-yellow-100 text-yellow-700' :
                        booking.status === 'completed' ? 'bg-blue-100 text-blue-700' :
                        booking.status === 'canceled' ? 'bg-red-100 text-red-700' :
                        'bg-gray-100 text-gray-700'
                      }`}>
                        {booking.status}
                      </span>
                    </td>
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-2">
                        {(booking.status === 'accepted' || booking.status === 'pending') && !booking.refunded && (
                          <button
                            onClick={() => openConfirmDialog('cancel', booking.id, booking.bikeTitle || 'booking')}
                            className="p-2 hover:bg-red-50 rounded-lg group"
                            title="Cancel Booking"
                          >
                            <Ban size={18} className="text-muted group-hover:text-red-600" />
                          </button>
                        )}
                        {booking.status === 'canceled' && !booking.refunded && booking.subtotalEUR && (
                          <button
                            onClick={() => openConfirmDialog('refund', booking.id, booking.bikeTitle || 'booking', booking.subtotalEUR)}
                            className="p-2 hover:bg-blue-50 rounded-lg group"
                            title="Issue Refund"
                          >
                            <DollarSign size={18} className="text-muted group-hover:text-blue-600" />
                          </button>
                        )}
                        {booking.refunded && (
                          <span className="text-xs text-green-600">Refunded</span>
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
          setRefundAmount(0);
        }}
        onConfirm={handleAction}
        title={
          confirmAction?.type === 'cancel' ? 'Cancel Booking' :
          'Issue Refund'
        }
        message={
          confirmAction?.type === 'cancel'
            ? `Are you sure you want to cancel ${confirmAction?.bookingTitle}? The user and provider will be notified.`
            : `Are you sure you want to issue a refund of €${refundAmount.toFixed(2)} for ${confirmAction?.bookingTitle}?`
        }
        confirmText={
          confirmAction?.type === 'cancel' ? 'Cancel Booking' :
          'Issue Refund'
        }
        variant="danger"
        isLoading={isProcessing}
      />
    </div>
  );
}
