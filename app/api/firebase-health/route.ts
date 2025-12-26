import { NextResponse } from 'next/server';

export async function GET() {
  // Dev-only health check endpoint
  if (process.env.NODE_ENV !== 'development') {
    return NextResponse.json({ error: 'Not available in production' }, { status: 404 });
  }

  // Check Firebase configuration
  const hasRequiredKeys = !!(
    process.env.NEXT_PUBLIC_FIREBASE_API_KEY &&
    process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN &&
    process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID &&
    process.env.NEXT_PUBLIC_FIREBASE_APP_ID
  );
  const forceFirebase = process.env.NEXT_PUBLIC_FORCE_FIREBASE === 'true';
  const configured = hasRequiredKeys || forceFirebase;
  
  return NextResponse.json({
    configured,
    isFirebaseConfigured: configured,
    projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || 'n/a',
    hasAuth: configured, // Auth is available when Firebase is configured
  });
}
