'use client';

export const dynamic = "force-dynamic";

import { Users, Building2, Bike, CalendarCheck, DollarSign, TrendingUp, AlertCircle } from 'lucide-react';
import { useAdminStats, useRecentBookings } from '@/lib/hooks/useAdminData';
import Link from 'next/link';

export default function AdminDashboard() {
  const { stats, loading: statsLoading } = useAdminStats();
  const { bookings: recentBookings, loading: bookingsLoading } = useRecentBookings(5);

  const statCards = stats ? [
    { name: 'Total Users', value: stats.totalUsers.toLocaleString(), change: `${stats.activeUsers} active`, icon: Users, color: 'text-blue-500', bgColor: 'bg-blue-50' },
    { name: 'Active Providers', value: stats.activeProviders.toString(), change: `${stats.totalProviders} total`, icon: Building2, color: 'text-green-500', bgColor: 'bg-green-50' },
    { name: 'Total Motorcycles', value: stats.totalBikes.toString(), change: `${stats.activeBikes} active`, icon: Bike, color: 'text-purple-500', bgColor: 'bg-purple-50' },
    { name: 'Active Bookings', value: stats.activeBookings.toString(), change: `${stats.totalBookings} total`, icon: CalendarCheck, color: 'text-orange-500', bgColor: 'bg-orange-50' },
    { name: 'Monthly Revenue', value: `€${stats.monthlyRevenue.toFixed(0)}`, change: `€${stats.platformRevenue.toFixed(0)} platform`, icon: DollarSign, color: 'text-emerald-500', bgColor: 'bg-emerald-50' },
    { name: 'Platform Commission', value: '15%', change: `€${stats.platformRevenue.toFixed(0)}`, icon: TrendingUp, color: 'text-cyan-500', bgColor: 'bg-cyan-50' },
  ] : [];

  if (statsLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-ocean mx-auto mb-4"></div>
          <p className="text-muted">Loading dashboard...</p>
        </div>
      </div>
    );
  }
  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-3xl font-bold text-text">Dashboard Overview</h1>
        <p className="text-muted mt-1">Welcome back! Here&apos;s what&apos;s happening with your platform.</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
        {statCards.map((stat) => {
          const Icon = stat.icon;
          return (
            <div key={stat.name} className="bg-card border border-border rounded-xl p-4 sm:p-6 shadow-sm">
              <div className="flex items-center justify-between">
                <div className={`p-2 sm:p-3 rounded-lg ${stat.bgColor}`}>
                  <Icon className={stat.color} size={20} />
                </div>
                <span className="text-xs sm:text-sm font-medium text-muted">{stat.change}</span>
              </div>
              <div className="mt-3 sm:mt-4">
                <p className="text-xs sm:text-sm text-muted">{stat.name}</p>
                <p className="text-xl sm:text-2xl font-bold text-text mt-1">{stat.value}</p>
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
        {/* Recent Bookings */}
        <div className="lg:col-span-2 bg-card border border-border rounded-xl p-4 sm:p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4 sm:mb-6">
            <h2 className="text-lg sm:text-xl font-bold text-text">Recent Bookings</h2>
            <a href="/admin/bookings" className="text-xs sm:text-sm text-ocean hover:underline">View All</a>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left py-2 sm:py-3 px-2 sm:px-4 text-xs sm:text-sm font-medium text-muted">Booking ID</th>
                  <th className="text-left py-2 sm:py-3 px-2 sm:px-4 text-xs sm:text-sm font-medium text-muted">User</th>
                  <th className="text-left py-2 sm:py-3 px-2 sm:px-4 text-xs sm:text-sm font-medium text-muted">Motorcycle</th>
                  <th className="text-left py-2 sm:py-3 px-2 sm:px-4 text-xs sm:text-sm font-medium text-muted">Amount</th>
                  <th className="text-left py-2 sm:py-3 px-2 sm:px-4 text-xs sm:text-sm font-medium text-muted">Status</th>
                </tr>
              </thead>
              <tbody>
                {recentBookings.map((booking) => (
                  <tr key={booking.id} className="border-b border-border hover:bg-surface">
                    <td className="py-2 sm:py-3 px-2 sm:px-4 text-xs sm:text-sm font-medium text-text">{booking.id}</td>
                    <td className="py-2 sm:py-3 px-2 sm:px-4 text-xs sm:text-sm text-text">{booking.user}</td>
                    <td className="py-2 sm:py-3 px-2 sm:px-4 text-xs sm:text-sm text-muted">{booking.bike}</td>
                    <td className="py-2 sm:py-3 px-2 sm:px-4 text-xs sm:text-sm font-semibold text-text">{booking.amount}</td>
                    <td className="py-2 sm:py-3 px-2 sm:px-4">
                      <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${
                        booking.status === 'confirmed' 
                          ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' 
                          : 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400'
                      }`}>
                        {booking.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {bookingsLoading && (
              <div className="text-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-ocean mx-auto"></div>
              </div>
            )}
            {!bookingsLoading && recentBookings.length === 0 && (
              <div className="text-center py-8">
                <p className="text-muted">No recent bookings</p>
              </div>
            )}
          </div>
        </div>

        {/* Quick Stats */}
        <div className="bg-card border border-border rounded-xl p-4 sm:p-6 shadow-sm">
          <h2 className="text-lg sm:text-xl font-bold text-text mb-4 sm:mb-6">Platform Health</h2>
          {stats && (
            <div className="space-y-3 sm:space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-xs sm:text-sm text-muted">Total Revenue</span>
                <span className="text-base sm:text-lg font-bold text-text">€{stats.monthlyRevenue.toFixed(0)}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-xs sm:text-sm text-muted">Platform Share (15%)</span>
                <span className="text-base sm:text-lg font-bold text-green-600">€{stats.platformRevenue.toFixed(0)}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-xs sm:text-sm text-muted">Active Bookings</span>
                <span className="text-base sm:text-lg font-bold text-ocean">{stats.activeBookings}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-xs sm:text-sm text-muted">Verified Providers</span>
                <span className="text-base sm:text-lg font-bold text-purple-600">{stats.activeProviders}</span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-card border border-border rounded-xl p-4 sm:p-6 shadow-sm">
        <h2 className="text-lg sm:text-xl font-bold text-text mb-4">Quick Actions</h2>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <a href="/admin/users" className="p-3 sm:p-4 bg-surface border border-border rounded-lg hover:bg-border transition-colors text-center">
            <Users className="mx-auto mb-2 text-ocean" size={20} />
            <p className="text-xs sm:text-sm font-medium text-text">Manage Users</p>
          </a>
          <a href="/admin/providers" className="p-3 sm:p-4 bg-surface border border-border rounded-lg hover:bg-border transition-colors text-center">
            <Building2 className="mx-auto mb-2 text-ocean" size={20} />
            <p className="text-xs sm:text-sm font-medium text-text">Verify Providers</p>
          </a>
          <a href="/admin/motorcycles" className="p-3 sm:p-4 bg-surface border border-border rounded-lg hover:bg-border transition-colors text-center">
            <Bike className="mx-auto mb-2 text-ocean" size={20} />
            <p className="text-xs sm:text-sm font-medium text-text">Approve Listings</p>
          </a>
          <a href="/admin/payments" className="p-3 sm:p-4 bg-surface border border-border rounded-lg hover:bg-border transition-colors text-center">
            <DollarSign className="mx-auto mb-2 text-ocean" size={20} />
            <p className="text-xs sm:text-sm font-medium text-text">View Payments</p>
          </a>
        </div>
      </div>
    </div>
  );
}
