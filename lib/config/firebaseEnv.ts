/**
 * Firebase Environment Configuration
 * Strict environment variable reader with proper detection
 * 
 * IMPORTANT: This module must only be imported in client components
 * to avoid SSR/client divergence issues.
 */

// Required Firebase configuration keys
const REQUIRED_KEYS = [
  'NEXT_PUBLIC_FIREBASE_API_KEY',
  'NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN',
  'NEXT_PUBLIC_FIREBASE_PROJECT_ID',
  'NEXT_PUBLIC_FIREBASE_APP_ID',
] as const;

/**
 * Read Firebase public environment variables
 */
export const firebasePublicEnv = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY || '',
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN || '',
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || '',
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET || '',
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || '',
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID || '',
  measurementId: process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID || '',
};

/**
 * Check which required keys are missing
 */
function listMissingRequiredKeys(): string[] {
  return REQUIRED_KEYS.filter(key => {
    const value = process.env[key];
    return !value || value.trim().length === 0;
  });
}

/**
 * Check if all required Firebase keys are present
 */
function hasAllRequiredKeys(): boolean {
  return REQUIRED_KEYS.every(key => {
    const value = process.env[key];
    return value && value.trim().length > 0;
  });
}

/**
 * Is Firebase configured?
 * True if all required keys are present OR FORCE_FIREBASE is enabled
 */
const hasAll = hasAllRequiredKeys();
const forceFirebase = process.env.NEXT_PUBLIC_FORCE_FIREBASE === 'true';
export const isConfigured = hasAll || forceFirebase;

/**
 * Should we use Firebase Emulator?
 * Default: false (use live)
 * Only true if explicitly set via NEXT_PUBLIC_USE_EMULATOR=true
 */
export const useEmulator = process.env.NEXT_PUBLIC_USE_EMULATOR === 'true';

/**
 * Diagnostic logging (client-side only, runs once on first render)
 */
if (typeof window !== 'undefined') {
  // Log once on boot
  console.info(
    '[Firebase] configured=',
    isConfigured,
    'emulator=',
    useEmulator,
    'project=',
    process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || 'n/a'
  );

  if (!isConfigured) {
    const missing = listMissingRequiredKeys();
    console.warn('[Firebase] Missing keys:', missing);
    console.warn('[Firebase] Create .env.local in project root with Firebase config from console');
  }
}

/**
 * Export for server-side health checks
 */
export function getFirebaseStatus() {
  return {
    configured: isConfigured,
    emulator: useEmulator,
    projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || 'n/a',
    missingKeys: !isConfigured ? listMissingRequiredKeys() : [],
  };
}
