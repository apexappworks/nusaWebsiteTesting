/**
 * Firebase Admin SDK Initialization
 * 
 * IMPORTANT: This file is SERVER-ONLY and must never be imported in client code.
 * Used in Server Actions and API Routes for privileged operations.
 */

import { initializeApp, getApps, cert, App } from 'firebase-admin/app';
import { getFirestore, Firestore } from 'firebase-admin/firestore';
import { getAuth, Auth } from 'firebase-admin/auth';

let adminApp: App | undefined;
let adminDb: Firestore | undefined;
let adminAuth: Auth | undefined;

/**
 * Initialize Firebase Admin SDK (singleton)
 * 
 * In production: Uses service account credentials
 * In emulator: Connects to local emulator
 */
function initializeAdmin(): App {
  if (adminApp) return adminApp;

  const existingApps = getApps();
  if (existingApps.length > 0) {
    adminApp = existingApps[0];
    return adminApp;
  }

  // Check if using emulator
  const useEmulator = process.env.NODE_ENV === 'development';

  if (useEmulator) {
    // Emulator mode: Use project ID only
    adminApp = initializeApp({
      projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || 'demo-project',
    });

    // Connect to Firestore emulator
    process.env.FIRESTORE_EMULATOR_HOST = 'localhost:8080';
    process.env.FIREBASE_AUTH_EMULATOR_HOST = 'localhost:9099';

    console.log('🔥 Admin SDK: Connected to emulators');
  } else {
    // Production mode: Use service account
    const serviceAccount = process.env.FIREBASE_SERVICE_ACCOUNT_KEY;

    if (!serviceAccount) {
      throw new Error(
        'FIREBASE_SERVICE_ACCOUNT_KEY environment variable is required in production'
      );
    }

    try {
      const credentials = JSON.parse(serviceAccount);
      adminApp = initializeApp({
        credential: cert(credentials),
        projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
      });

      console.log('🔥 Admin SDK: Initialized with service account');
    } catch (error) {
      console.error('Failed to parse service account key:', error);
      throw new Error('Invalid FIREBASE_SERVICE_ACCOUNT_KEY format');
    }
  }

  return adminApp;
}

/**
 * Get Admin Firestore instance
 */
export function getAdminFirestore(): Firestore {
  if (adminDb) return adminDb;

  const app = initializeAdmin();
  adminDb = getFirestore(app);

  return adminDb;
}

/**
 * Get Admin Auth instance
 */
export function getAdminAuth(): Auth {
  if (adminAuth) return adminAuth;

  const app = initializeAdmin();
  adminAuth = getAuth(app);

  return adminAuth;
}

/**
 * Verify that this is running on the server
 */
export function ensureServerContext() {
  if (typeof window !== 'undefined') {
    throw new Error('Admin SDK can only be used on the server');
  }
}
