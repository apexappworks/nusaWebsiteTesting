'use client';

export const dynamic = "force-dynamic";

import { useState, useEffect } from 'react';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '@/config/config';
import { Users, Building2, Bike, CalendarCheck, DollarSign, TrendingUp, Loader2, MapPin, Award } from 'lucide-react';
import { useAdminAnalytics } from '@/lib/hooks/useAdminAnalytics';

const monthlyData = [
  { month: 'Jan', bookings: 145, revenue: 12450 },
  { month: 'Feb', bookings: 167, revenue: 14230 },
  { month: 'Mar', bookings: 189, revenue: 16780 },
  { month: 'Apr', bookings: 201, revenue: 18900 },
  { month: 'May', bookings: 223, revenue: 21340 },
  { month: 'Jun', bookings: 198, revenue: 19560 },
];

const topProviders = [
  { name: 'Gili Bikes', bookings: 215, revenue: '€18,900' },
  { name: 'Lombok Rentals', bookings: 142, revenue: '€12,450' },
  { name: 'Island Motors', bookings: 98, revenue: '€8,230' },
  { name: 'Kuta Scooters', bookings: 67, revenue: '€5,890' },
  { name: 'Surf & Ride', bookings: 34, revenue: '€2,450' },
];

const popularBikes = [
  { name: 'Honda Vario 160', bookings: 61, type: 'scooter' },
  { name: 'Honda PCX 160', bookings: 45, type: 'scooter' },
  { name: 'Yamaha NMAX', bookings: 32, type: 'scooter' },
  { name: 'Vespa Primavera', bookings: 28, type: 'scooter' },
  { name: 'Kawasaki Ninja 250', bookings: 12, type: 'sport' },
];

export default function AnalyticsPage() {
  const { data, loading, error } = useAdminAnalytics();

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loader2 className="animate-spin text-ocean" size={32} />
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-xl p-6 text-center">
        <p className="text-red-600 font-medium">Error loading analytics: {error}</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-text">Analytics & Reports</h1>
        <p className="text-muted mt-1">Platform-wide statistics and insights</p>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-card border border-border rounded-xl p-6">
          <div className="flex items-center gap-2 mb-2">
            <CalendarCheck className="text-blue-500" size={20} />
            <p className="text-sm text-muted">Total Bookings</p>
          </div>
          <p className="text-2xl font-bold text-text">{data?.totalBookings}</p>
          <p className="text-sm text-green-600 mt-1">+0% from last month</p>
        </div>
        <div className="bg-card border border-border rounded-xl p-6">
          <div className="flex items-center gap-2 mb-2">
            <DollarSign className="text-green-500" size={20} />
            <p className="text-sm text-muted">Total Revenue</p>
          </div>
          <p className="text-2xl font-bold text-text">€{data?.totalRevenue}</p>
          <p className="text-sm text-green-600 mt-1">+0% growth</p>
        </div>
        <div className="bg-card border border-border rounded-xl p-6">
          <div className="flex items-center gap-2 mb-2">
            <Users className="text-purple-500" size={20} />
            <p className="text-sm text-muted">New Users</p>
          </div>
          <p className="text-2xl font-bold text-text">{data?.newUsers}</p>
          <p className="text-sm text-green-600 mt-1">+0% this month</p>
        </div>
        <div className="bg-card border border-border rounded-xl p-6">
          <div className="flex items-center gap-2 mb-2">
            <TrendingUp className="text-orange-500" size={20} />
            <p className="text-sm text-muted">Conversion Rate</p>
          </div>
          <p className="text-2xl font-bold text-text">0%</p>
          <p className="text-sm text-green-600 mt-1">+0% improvement</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Monthly Trends */}
        {data?.monthlyData && (
          <div className="bg-card border border-border rounded-xl p-6">
            <h2 className="text-xl font-bold text-text mb-6">Monthly Trends</h2>
            <div className="space-y-4">
              {data.monthlyData.map((monthData) => (
                <div key={monthData.month} className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm font-medium text-text">{monthData.month}</span>
                      <span className="text-sm text-muted">{monthData.bookings} bookings</span>
                    </div>
                    <div className="w-full bg-surface rounded-full h-2">
                      <div
                        className="bg-ocean rounded-full h-2"
                        style={{ width: `${(monthData.bookings / 250) * 100}%` }}
                      />
                    </div>
                  </div>
                  <span className="ml-4 text-sm font-semibold text-text w-20 text-right">€{(monthData.revenue / 1000).toFixed(1)}k</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Top Providers */}
        {data?.topProviders && (
          <div className="bg-card border border-border rounded-xl p-6">
            <h2 className="text-xl font-bold text-text mb-6">Top Performing Providers</h2>
            <div className="space-y-4">
              {data.topProviders.map((provider, index) => (
                <div key={provider.name} className="flex items-center gap-4">
                  <div className="w-8 h-8 rounded-full bg-ocean bg-opacity-10 flex items-center justify-center">
                    <span className="text-sm font-bold text-ocean">#{index + 1}</span>
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-text">{provider.name}</p>
                    <p className="text-xs text-muted">{provider.bookings} bookings</p>
                  </div>
                  <span className="text-sm font-semibold text-text">{provider.revenue}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Popular Bikes */}
        {data?.popularBikes && (
          <div className="bg-card border border-border rounded-xl p-6">
            <h2 className="text-xl font-bold text-text mb-6">Most Popular Motorcycles</h2>
            <div className="space-y-4">
              {data.popularBikes.map((bike, index) => (
                <div key={bike.name} className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-lg bg-surface flex items-center justify-center">
                    <Bike className="text-ocean" size={20} />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-text">{bike.name}</p>
                    <p className="text-xs text-muted capitalize">{bike.type}</p>
                  </div>
                  <span className="px-3 py-1 bg-ocean bg-opacity-10 text-ocean text-sm font-semibold rounded-full">
                    {bike.bookings}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Cancellation & Refund Rate */}
        <div className="bg-card border border-border rounded-xl p-6">
          <h2 className="text-xl font-bold text-text mb-6">Performance Metrics</h2>
          <div className="space-y-6">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-muted">Booking Completion Rate</span>
                <span className="text-sm font-semibold text-green-600">{data?.bookingCompletionRate}%</span>
              </div>
              <div className="w-full bg-surface rounded-full h-2">
                <div className="bg-green-500 rounded-full h-2" style={{ width: `${data?.bookingCompletionRate}%` }} />
              </div>
            </div>
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-muted">Cancellation Rate</span>
                <span className="text-sm font-semibold text-yellow-600">{data?.cancellationRate}%</span>
              </div>
              <div className="w-full bg-surface rounded-full h-2">
                <div className="bg-yellow-500 rounded-full h-2" style={{ width: `${data?.cancellationRate}%` }} />
              </div>
            </div>
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-muted">Refund Rate</span>
                <span className="text-sm font-semibold text-red-600">{data?.refundRate}%</span>
              </div>
              <div className="w-full bg-surface rounded-full h-2">
                <div className="bg-red-500 rounded-full h-2" style={{ width: `${data?.refundRate}%` }} />
              </div>
            </div>
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-muted">Average Booking Duration</span>
                <span className="text-sm font-semibold text-text">{data?.avgBookingDuration} days</span>
              </div>
            </div>
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-muted">Average Order Value</span>
                <span className="text-sm font-semibold text-text">€{data?.avgOrderValue}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
