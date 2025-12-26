import { NextResponse } from 'next/server';
import bikesData from '@/data/bikes.json';
import usersData from '@/data/users.json';
import providersData from '@/data/providers.json';
import bookingsData from '@/data/bookings.json';
import testimonialsData from '@/data/testimonials.json';

export async function GET() {
  const report = {
    ok: true,
    timestamp: new Date().toISOString(),
    data: {
      bikes: { count: bikesData.length, present: bikesData.length > 0 },
      users: { count: usersData.length, present: usersData.length > 0 },
      providers: { count: providersData.length, present: providersData.length > 0 },
      bookings: { count: bookingsData.length, present: bookingsData.length > 0 },
      testimonials: { count: testimonialsData.length, present: testimonialsData.length > 0 },
    },
    routes: {
      site: ['/', '/explore', '/bike/[id]', '/about', '/faq', '/contact'],
      legal: ['/legal/privacy', '/legal/terms'],
      auth: ['/login', '/register'],
      dashboard: [
        '/dashboard/user',
        '/dashboard/user/bookings',
        '/dashboard/provider',
        '/dashboard/provider/bikes',
        '/dashboard/provider/bookings',
        '/dashboard/admin',
        '/dashboard/admin/users',
        '/dashboard/admin/providers',
      ],
      api: ['/api/health', '/api/og', '/api/selftest'],
    },
  };

  return NextResponse.json(report);
}
