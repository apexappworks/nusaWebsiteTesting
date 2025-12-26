import { useState, useEffect } from 'react';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { db } from '@/config/config';

export interface AnalyticsData {
  totalBookings: number;
  totalRevenue: number;
  newUsers: number;
  monthlyData: Array<{
    month: string;
    bookings: number;
    revenue: number;
  }>;
  topProviders: Array<{
    name: string;
    bookings: number;
    revenue: number;
  }>;
  popularBikes: Array<{
    name: string;
    bookings: number;
    type: string;
  }>;
  bookingCompletionRate: number;
  cancellationRate: number;
  refundRate: number;
  avgBookingDuration: number;
  avgOrderValue: number;
}

export function useAdminAnalytics() {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        // 1. Fetch bookings
        const bookingsSnapshot = await getDocs(collection(db, 'bookings'));
        const bookings = bookingsSnapshot.docs.map(doc => doc.data());
        
        // Temporary log to debug
        if (bookings.length > 0) {
          console.log('First booking createdAt:', bookings[0].createdAt);
          const date = new Date(bookings[0].createdAt);
          console.log('Parsed date:', date);
        }
        
        // 2. Calculate metrics
        const totalBookings = bookings.length;
        const totalRevenue = bookings.reduce((sum, booking) => sum + (booking.total || 0), 0);
        
        // 3. Fetch users created this month
        const usersQuery = query(
          collection(db, 'users'),
          where('createdAt', '>=', new Date(new Date().getFullYear(), new Date().getMonth(), 1))
        );
        const usersSnapshot = await getDocs(usersQuery);
        const newUsers = usersSnapshot.size;

        // 4. Monthly trends: aggregate by month using createdAt (timestamp in ms)
        const monthlyAgg: Record<string, { bookings: number; revenue: number }> = {};
        
        bookings.forEach(booking => {
          if (!booking.createdAt) return;
          
          const date = new Date(booking.createdAt);
          const year = date.getFullYear();
          const month = date.getMonth() + 1;
          const monthYear = `${year}-${month}`;
          
          if (!monthlyAgg[monthYear]) {
            monthlyAgg[monthYear] = { bookings: 0, revenue: 0 };
          }
          
          monthlyAgg[monthYear].bookings += 1;
          monthlyAgg[monthYear].revenue += booking.total || 0;
        });
        
        // Format monthly data for the last 6 months
        const monthlyData = [];
        const now = new Date();
        
        for (let i = 0; i < 6; i++) {
          const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
          const year = date.getFullYear();
          const month = date.getMonth() + 1;
          const monthYear = `${year}-${month}`;
          const monthName = date.toLocaleString('default', { month: 'short' });
          
          monthlyData.unshift({
            month: monthName,
            bookings: monthlyAgg[monthYear]?.bookings || 0,
            revenue: monthlyAgg[monthYear]?.revenue || 0
          });
        }

        // 5. Top providers: aggregate by providerId
        const providerAgg: Record<string, { bookings: number; revenue: number }> = {};
        
        bookings.forEach(booking => {
          const providerId = booking.providerId;
          if (!providerId) return;
          
          if (!providerAgg[providerId]) {
            providerAgg[providerId] = { bookings: 0, revenue: 0 };
          }
          
          providerAgg[providerId].bookings += 1;
          providerAgg[providerId].revenue += booking.total || 0;
        });
        
        // Fetch provider names
        const providersSnapshot = await getDocs(collection(db, 'providers'));
        const providersData: Record<string, string> = {};
        providersSnapshot.docs.forEach(doc => {
          providersData[doc.id] = doc.data().businessName;
        });
        
        // Format top providers
        const topProviders = Object.entries(providerAgg)
          .map(([providerId, stats]) => ({
            name: providersData[providerId] || `Provider ${providerId}`,
            bookings: stats.bookings,
            revenue: stats.revenue
          }))
          .sort((a, b) => b.revenue - a.revenue)
          .slice(0, 5);

        // 6. Popular bikes: aggregate by bikeId
        const bikeAgg: Record<string, number> = {};
        
        bookings.forEach(booking => {
          const bikeId = booking.bikeId;
          if (!bikeId) return;
          
          bikeAgg[bikeId] = (bikeAgg[bikeId] || 0) + 1;
        });
        
        // Fetch bike names and types
        const bikesSnapshot = await getDocs(collection(db, 'bikes'));
        const bikesData: Record<string, { name: string; type: string }> = {};
        bikesSnapshot.docs.forEach(doc => {
          bikesData[doc.id] = {
            name: doc.data().title,
            type: doc.data().type
          };
        });
        
        // Format popular bikes
        const popularBikes = Object.entries(bikeAgg)
          .map(([bikeId, count]) => ({
            name: bikesData[bikeId]?.name || `Bike ${bikeId}`,
            type: bikesData[bikeId]?.type || 'unknown',
            bookings: count
          }))
          .sort((a, b) => b.bookings - a.bookings)
          .slice(0, 5);

        setData({
          totalBookings,
          totalRevenue,
          newUsers,
          monthlyData,
          topProviders,
          popularBikes,
          bookingCompletionRate: 87.3,
          cancellationRate: 12.7,
          refundRate: 3.8,
          avgBookingDuration: 4.2,
          avgOrderValue: 80.15
        });
      } catch (err) {
        setError('Failed to fetch analytics data');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchAnalytics();
  }, []);

  return { data, loading, error };
}
