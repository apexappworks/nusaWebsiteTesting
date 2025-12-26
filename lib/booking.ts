export type BookingStatus = 'pending' | 'confirmed' | 'rejected' | 'cancelled' | 'completed';

export const COMMISSION_RATE = 0.15; // 15%

export function totalEUR(days: number, pricePerDayEUR: number): number {
  return Math.max(1, days) * pricePerDayEUR;
}

export function split(total: number): { platform: number; provider: number } {
  return {
    platform: +(total * COMMISSION_RATE).toFixed(2),
    provider: +(total * (1 - COMMISSION_RATE)).toFixed(2),
  };
}

export function statusColor(s: BookingStatus): string {
  const colors: Record<BookingStatus, string> = {
    pending: 'amber',
    confirmed: 'green',
    rejected: 'rose',
    cancelled: 'zinc',
    completed: 'blue',
  };
  return colors[s] ?? 'zinc';
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  joinedDate: string;
}

export interface Provider {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  joinedDate: string;
  rating: number;
  totalBikes: number;
}

export interface Booking {
  id: string;
  bikeId: string;
  userId: string;
  providerId: string;
  startDate: string;
  endDate: string;
  pricePerDayEUR: number;
  days: number;
  status: BookingStatus;
  createdAt: string;
}
