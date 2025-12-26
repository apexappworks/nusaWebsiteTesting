import { NextResponse } from 'next/server';

export async function GET() {
  return NextResponse.json({ 
    ok: true, 
    ts: Date.now(),
    routes: [
      '/',
      '/explore',
      '/bike/[id]',
      '/about',
      '/faq',
      '/contact',
      '/legal/privacy',
      '/legal/terms',
      '/dashboard/user',
      '/dashboard/provider',
      '/dashboard/admin',
    ],
  });
}
