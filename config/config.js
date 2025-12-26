// Import the functions you need from the Firebase SDKs
import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getDatabase } from 'firebase/database';
import { getStorage } from 'firebase/storage';
import { getAnalytics, isSupported } from 'firebase/analytics';

// Check if Firebase is configured (4 required keys OR force flag)
const hasRequiredKeys = !!(
  process.env.NEXT_PUBLIC_FIREBASE_API_KEY &&
  process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN &&
  process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID &&
  process.env.NEXT_PUBLIC_FIREBASE_APP_ID
);
const forceFirebase = process.env.NEXT_PUBLIC_FORCE_FIREBASE === 'true';
export const isFirebaseConfigured = hasRequiredKeys || forceFirebase;

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY || "AIzaSyDnJPqPd4Vv_yB7OQah7Jwfox99nisbwuk",
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN || "nusawebsite-54dd0.firebaseapp.com",
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || "nusawebsite-54dd0",
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET || "nusawebsite-54dd0.firebasestorage.app",
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || "313136353475",
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID || "1:313136353475:web:96c1c00eaefe279f70d276",
  measurementId: process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID || "G-TWMX6927ZR",
  databaseURL: process.env.NEXT_PUBLIC_FIREBASE_DATABASE_URL || "https://nusawebsite-54dd0-default-rtdb.firebaseio.com"
};

// Initialize Firebase
// Prevent multiple initializations (important for Next.js hot reload)
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();

// Initialize Firebase services
const auth = getAuth(app);
const db = getFirestore(app);
const rtdb = getDatabase(app);
const storage = getStorage(app);

// Initialize Analytics only on client side and if supported
let analytics = null;
if (typeof window !== 'undefined') {
  isSupported().then((supported) => {
    if (supported) {
      analytics = getAnalytics(app);
    }
  });
}

// Client-side diagnostic logging (runs once)
if (typeof window !== 'undefined') {
  console.log(
    '[Firebase] configured=',
    isFirebaseConfigured,
    'project=',
    process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || firebaseConfig.projectId
  );
}

// Export all Firebase services for use throughout the app
export { app, auth, db, rtdb, storage, analytics };