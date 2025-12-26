import createMiddleware from 'next-intl/middleware';
import { NextRequest, NextResponse } from 'next/server';

const intlMiddleware = createMiddleware({
  locales: ['en', 'es'],
  defaultLocale: 'en',
  localePrefix: 'always',
});

export default function middleware(request: NextRequest) {
  // Check if the request is for admin routes
  if (request.nextUrl.pathname.startsWith('/admin')) {
    // Allow admin routes without locale prefix
    return NextResponse.next();
  }

  // Apply locale middleware for all other routes
  return intlMiddleware(request);
}

export const config = {
  matcher: ['/((?!_next|.*\\..*|api).*)'],
};
