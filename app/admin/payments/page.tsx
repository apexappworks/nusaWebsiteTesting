'use client';

export const dynamic = "force-dynamic";

import { useState, useEffect } from 'react';
import { Search, DollarSign, TrendingUp, Eye, RefreshCw, Loader2 } from 'lucide-react';
import { collection, getDocs, Timestamp } from 'firebase/firestore';
import { db } from '@/config/config';

export default function PaymentsManagement() {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [bookings, setBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPayments = async () => {
      try {
        setLoading(true);
        console.log('[Payments] Fetching bookings from Firestore...');
        const bookingsSnapshot = await getDocs(collection(db, 'bookings'));
        const bookingsData = bookingsSnapshot.docs.map(doc => {
          const data = doc.data();
          return {
            id: doc.id,
            ...data,
            createdAt: data.createdAt instanceof Timestamp ? data.createdAt.toMillis() : data.createdAt,
          };
        });
        setBookings(bookingsData);
        console.log('[Payments] Loaded', bookingsData.length, 'bookings');
      } catch (error) {
        console.error('[Payments] Error:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchPayments();
  }, []);

  const completedBookings = bookings.filter(b => b.status?.toLowerCase() === 'completed');
  const totalRevenue = completedBookings.reduce((sum, b) => sum + (b.pricePerDay || b.pricePerDayEUR || 0) * (b.days || 1), 0);
  const platformCommission = totalRevenue * 0.15;
  const providerPayouts = totalRevenue * 0.85;
  const pendingPayouts = bookings.filter(b => b.status?.toLowerCase() === 'confirmed').reduce((sum, b) => sum + (b.pricePerDay || b.pricePerDayEUR || 0) * (b.days || 1) * 0.85, 0);

  const filteredPayments = bookings.filter(booking => {
    const matchesSearch = booking.id.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filterStatus === 'all' || booking.status?.toLowerCase() === filterStatus.toLowerCase();
    return matchesSearch && matchesFilter;
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-text">Payments & Commission</h1>
        <p className="text-muted mt-1">Track payments, commissions, and provider payouts</p>
      </div>

      {/* Revenue Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-card border border-border rounded-xl p-6">
          <div className="flex items-center gap-2 mb-2">
            <DollarSign className="text-green-500" size={20} />
            <p className="text-sm text-muted">Total Revenue</p>
          </div>
          <p className="text-2xl font-bold text-text">€{totalRevenue.toFixed(2)}</p>
          <p className="text-sm text-muted mt-1">From {completedBookings.length} completed bookings</p>
        </div>
        <div className="bg-card border border-border rounded-xl p-6">
          <div className="flex items-center gap-2 mb-2">
            <TrendingUp className="text-blue-500" size={20} />
            <p className="text-sm text-muted">Platform Commission (15%)</p>
          </div>
          <p className="text-2xl font-bold text-text">€{platformCommission.toFixed(2)}</p>
          <p className="text-sm text-muted mt-1">15% commission</p>
        </div>
        <div className="bg-card border border-border rounded-xl p-6">
          <div className="flex items-center gap-2 mb-2">
            <DollarSign className="text-purple-500" size={20} />
            <p className="text-sm text-muted">Provider Payouts (85%)</p>
          </div>
          <p className="text-2xl font-bold text-text">€{providerPayouts.toFixed(2)}</p>
          <p className="text-sm text-muted mt-1">85% provider share</p>
        </div>
        <div className="bg-card border border-border rounded-xl p-6">
          <div className="flex items-center gap-2 mb-2">
            <RefreshCw className="text-orange-500" size={20} />
            <p className="text-sm text-muted">Pending Payouts</p>
          </div>
          <p className="text-2xl font-bold text-text">€{pendingPayouts.toFixed(2)}</p>
          <p className="text-sm text-muted mt-1">{bookings.filter(b => b.status?.toLowerCase() === 'confirmed').length} confirmed bookings</p>
        </div>
      </div>

      {/* Search and Filter */}
      <div className="bg-card border border-border rounded-xl p-6">
        <div className="flex gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted" size={20} />
            <input
              type="text"
              placeholder="Search by payment ID..."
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
            <option value="succeeded">Succeeded</option>
            <option value="failed">Failed</option>
            <option value="refunded">Refunded</option>
            <option value="pending">Pending</option>
          </select>
        </div>
      </div>

      {/* Payments Table */}
      {loading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="w-8 h-8 animate-spin text-ocean" />
          <span className="ml-3 text-muted">Loading payments...</span>
        </div>
      ) : bookings.length === 0 ? (
        <div className="bg-card border border-border rounded-xl p-12 text-center">
          <DollarSign className="mx-auto text-muted mb-4" size={48} />
          <h3 className="text-xl font-bold text-text mb-2">No Payments Yet</h3>
          <p className="text-muted">Payments will appear here once bookings are completed</p>
        </div>
      ) : (
      <div className="bg-card border border-border rounded-xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-surface border-b border-border">
              <tr>
                <th className="text-left py-4 px-6 text-sm font-medium text-muted">Payment ID</th>
                <th className="text-left py-4 px-6 text-sm font-medium text-muted">Booking</th>
                <th className="text-left py-4 px-6 text-sm font-medium text-muted">User</th>
                <th className="text-left py-4 px-6 text-sm font-medium text-muted">Provider</th>
                <th className="text-left py-4 px-6 text-sm font-medium text-muted">Amount</th>
                <th className="text-left py-4 px-6 text-sm font-medium text-muted">Commission</th>
                <th className="text-left py-4 px-6 text-sm font-medium text-muted">Payout</th>
                <th className="text-left py-4 px-6 text-sm font-medium text-muted">Status</th>
                <th className="text-left py-4 px-6 text-sm font-medium text-muted">Date</th>
                <th className="text-left py-4 px-6 text-sm font-medium text-muted">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredPayments.length === 0 ? (
                <tr>
                  <td colSpan={10} className="py-8 text-center text-muted">
                    No payments found
                  </td>
                </tr>
              ) : (
                filteredPayments.map((booking) => {
                  const amount = (booking.pricePerDay || booking.pricePerDayEUR || 0) * (booking.days || 1);
                  const commission = amount * 0.15;
                  const payout = amount * 0.85;
                  return (
                    <tr key={booking.id} className="border-b border-border hover:bg-surface">
                      <td className="py-4 px-6 text-sm font-medium text-text">{booking.id.slice(0, 8)}</td>
                      <td className="py-4 px-6 text-sm text-muted">{booking.id.slice(0, 12)}...</td>
                      <td className="py-4 px-6 text-sm text-text">{booking.userId?.slice(0, 8)}...</td>
                      <td className="py-4 px-6 text-sm text-muted">{booking.providerId?.slice(0, 8)}...</td>
                      <td className="py-4 px-6 text-sm font-semibold text-text">€{amount.toFixed(2)}</td>
                      <td className="py-4 px-6 text-sm text-green-600">€{commission.toFixed(2)}</td>
                      <td className="py-4 px-6 text-sm text-blue-600">€{payout.toFixed(2)}</td>
                      <td className="py-4 px-6">
                        <span className={`inline-flex px-3 py-1 text-xs font-medium rounded-full ${
                          booking.status?.toLowerCase() === 'completed' ? 'bg-green-100 text-green-700' :
                          booking.status?.toLowerCase() === 'confirmed' ? 'bg-blue-100 text-blue-700' :
                          booking.status?.toLowerCase() === 'pending' ? 'bg-yellow-100 text-yellow-700' :
                          'bg-gray-100 text-gray-700'
                        }`}>
                          {booking.status || 'Unknown'}
                        </span>
                      </td>
                      <td className="py-4 px-6 text-sm text-muted">
                        {booking.createdAt ? new Date(booking.createdAt).toLocaleDateString() : 'N/A'}
                      </td>
                      <td className="py-4 px-6">
                        <button className="p-2 hover:bg-border rounded-lg">
                          <Eye size={18} className="text-muted" />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
      )}
    </div>
  );
}
