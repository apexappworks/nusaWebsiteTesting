import { initializeApp, getApps, cert, App, applicationDefault } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore } from 'firebase-admin/firestore';

let adminApp: App | undefined;

function isRunningOnGoogleCloud(): boolean {
  // Check for Google Cloud environment indicators
  return !!(
    process.env.FIREBASE_CONFIG ||
    process.env.GCLOUD_PROJECT ||
    process.env.GOOGLE_CLOUD_PROJECT ||
    process.env.K_SERVICE || // Cloud Run
    process.env.FUNCTION_NAME // Cloud Functions
  );
}

export function getAdminApp() {
  if (adminApp) {
    return adminApp;
  }

  // Check if already initialized
  const existingApps = getApps();
  if (existingApps.length > 0) {
    adminApp = existingApps[0];
    return adminApp;
  }

  // Initialize Firebase Admin SDK
  try {
    const privateKey = process.env.FIREBASE_ADMIN_PRIVATE_KEY?.replace(/\\n/g, '\n');
    
    // Check if we have explicit credentials (local development)
    if (privateKey && process.env.FIREBASE_ADMIN_CLIENT_EMAIL && process.env.FIREBASE_ADMIN_PROJECT_ID) {
      adminApp = initializeApp({
        credential: cert({
          projectId: process.env.FIREBASE_ADMIN_PROJECT_ID,
          clientEmail: process.env.FIREBASE_ADMIN_CLIENT_EMAIL,
          privateKey: privateKey,
        }),
        databaseURL: process.env.NEXT_PUBLIC_FIREBASE_DATABASE_URL,
      });
      console.log('✅ Firebase Admin SDK initialized with service account');
    } else if (isRunningOnGoogleCloud()) {
      // Cloud Functions / Cloud Run: use Application Default Credentials
      adminApp = initializeApp({
        credential: applicationDefault(),
        projectId: process.env.GCLOUD_PROJECT || process.env.GOOGLE_CLOUD_PROJECT || 'nusawebsite-54dd0',
      });
      console.log('✅ Firebase Admin SDK initialized with ADC on Google Cloud');
    } else {
      // Fallback: try default initialization
      adminApp = initializeApp();
      console.log('✅ Firebase Admin SDK initialized with default settings');
    }

    return adminApp;
  } catch (error) {
    console.error('❌ Firebase Admin SDK initialization failed:', error);
    throw error;
  }
}

export function getAdminAuth() {
  return getAuth(getAdminApp());
}

export function getAdminFirestore() {
  return getFirestore(getAdminApp());
}
