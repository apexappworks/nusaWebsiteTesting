'use client';

import { initializeApp, getApps, FirebaseApp } from 'firebase/app';
import { getAuth, connectAuthEmulator, Auth } from 'firebase/auth';
import { getFirestore, connectFirestoreEmulator, Firestore } from 'firebase/firestore';
import { firebasePublicEnv, isConfigured, useEmulator } from '@/lib/config/firebaseEnv';

let app: FirebaseApp | undefined;
let auth: Auth | undefined;
let firestore: Firestore | undefined;

/**
 * Initialize Firebase app (singleton pattern)
 * This is the ONLY place that calls initializeApp
 */
function initializeFirebase(): FirebaseApp {
  if (!isConfigured) {
    throw new Error('Firebase is not configured. Set environment variables in .env.local');
  }

  if (app) return app;

  // Check if already initialized
  const existingApps = getApps();
  if (existingApps.length > 0) {
    app = existingApps[0];
    return app;
  }

  // Initialize new app with public env config
  app = initializeApp(firebasePublicEnv);

  return app;
}

/**
 * Get Firebase Auth instance
 */
export function getFirebaseAuth(): Auth {
  if (!isConfigured) {
    throw new Error('Firebase is not configured');
  }

  if (auth) return auth;

  const firebaseApp = initializeFirebase();
  auth = getAuth(firebaseApp);

  // Connect to emulator if enabled
  if (useEmulator && typeof window !== 'undefined') {
    try {
      connectAuthEmulator(auth, 'http://localhost:9099', { disableWarnings: true });
      console.log('🔥 Firebase Auth connected to emulator');
    } catch (error) {
      // Already connected
    }
  }

  return auth;
}

/**
 * Get Firestore instance
 */
export function getFirebaseFirestore(): Firestore {
  if (!isConfigured) {
    throw new Error('Firebase is not configured');
  }

  if (firestore) return firestore;

  const firebaseApp = initializeFirebase();
  firestore = getFirestore(firebaseApp);

  // Connect to emulator if enabled
  if (useEmulator && typeof window !== 'undefined') {
    try {
      connectFirestoreEmulator(firestore, 'localhost', 8080);
      console.log('🔥 Firestore connected to emulator');
    } catch (error) {
      // Already connected
    }
  }

  return firestore;
}

/**
 * Check if Firebase is enabled
 */
export function isFirebaseEnabled(): boolean {
  return isConfigured;
}

/**
 * Check if using emulator
 */
export function isUsingEmulator(): boolean {
  return useEmulator;
}
