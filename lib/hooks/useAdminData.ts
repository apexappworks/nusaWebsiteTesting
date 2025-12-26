'use client';

import { useState, useEffect } from 'react';
import { collection, query, getDocs, where, orderBy, limit } from 'firebase/firestore';
import { db } from '@/config/config';

export interface AdminStats {
  totalUsers: number;
  activeUsers: number;
  totalProviders: number;
  activeProviders: number;
  totalBikes: number;
  activeBikes: number;
  totalBookings: number;
  activeBookings: number;
  monthlyRevenue: number;
  platformRevenue: number;
}

export function useAdminStats() {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchStats() {
      if (!db) {
        setError('Firestore not initialized');
        setLoading(false);
        return;
      }

      try {
        // Fetch counts from Firestore
        const [usersSnap, providersSnap, bikesSnap, bookingsSnap] = await Promise.all([
          getDocs(collection(db, 'users')),
          getDocs(query(collection(db, 'users'), where('role', '==', 'provider'))),
          getDocs(collection(db, 'bikes')),
          getDocs(collection(db, 'bookings')),
        ]);

        const activeBookings = bookingsSnap.docs.filter(
          (doc) => doc.data().status === 'pending' || doc.data().status === 'accepted'
        );

        // Calculate revenue (simplified - should aggregate from actual bookings)
        let totalRevenue = 0;
        let platformFee = 0;
        bookingsSnap.docs.forEach((doc) => {
          const data = doc.data();
          if (data.status === 'accepted' || data.status === 'completed') {
            totalRevenue += data.subtotalEUR || 0;
            platformFee += data.platformFeeEUR || 0;
          }
        });

        setStats({
          totalUsers: usersSnap.size,
          activeUsers: usersSnap.docs.filter((d) => !d.data().suspended).length,
          totalProviders: providersSnap.size,
          activeProviders: providersSnap.docs.filter((d) => d.data().verified).length,
          totalBikes: bikesSnap.size,
          activeBikes: bikesSnap.docs.filter((d) => d.data().active).length,
          totalBookings: bookingsSnap.size,
          activeBookings: activeBookings.length,
          monthlyRevenue: totalRevenue,
          platformRevenue: platformFee,
        });
        setLoading(false);
      } catch (err) {
        console.error('Error fetching admin stats:', err);
        setError('Failed to fetch stats');
        setLoading(false);
      }
    }

    fetchStats();
  }, []);

  return { stats, loading, error };
}

export function useRecentBookings(limitCount = 5) {
  const [bookings, setBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchBookings() {
      if (!db) return;

      try {
        const q = query(
          collection(db, 'bookings'),
          orderBy('createdAt', 'desc'),
          limit(limitCount)
        );
        const snapshot = await getDocs(q);
        const data = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
        setBookings(data);
        setLoading(false);
      } catch (err) {
        console.error('Error fetching recent bookings:', err);
        setLoading(false);
      }
    }

    fetchBookings();
  }, [limitCount]);

  return { bookings, loading };
}
