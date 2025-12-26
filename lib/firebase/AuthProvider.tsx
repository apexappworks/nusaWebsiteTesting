'use client';

import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import {
  User,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut as firebaseSignOut,
  onAuthStateChanged,
  GoogleAuthProvider,
  signInWithPopup,
  setPersistence,
  browserLocalPersistence,
  updateProfile,
  sendSignInLinkToEmail,
  isSignInWithEmailLink,
  signInWithEmailLink,
} from 'firebase/auth';
import { doc, setDoc, getDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db } from '@/config/config';

interface AuthContextType {
  user: User | null;
  userRole: string | null;
  loading: boolean;
  error: string | null;
  registerEmailPassword: (name: string, email: string, password: string) => Promise<void>;
  loginEmailPassword: (email: string, password: string) => Promise<User>;
  loginWithGoogle: () => Promise<User>;
  sendPasswordlessLink: (email: string) => Promise<void>;
  completePasswordlessSignIn: (email: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [userRole, setUserRole] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Only run on client side
    if (typeof window === 'undefined') {
      setLoading(false);
      return;
    }

    if (!auth) {
      console.warn('[AuthProvider] Firebase auth not initialized');
      setLoading(false);
      return;
    }

    try {
      // Set persistence to local (survives browser restart)
      setPersistence(auth, browserLocalPersistence).catch((error) => {
        console.error('Failed to set persistence:', error);
      });

      const unsubscribe = onAuthStateChanged(auth, async (user) => {
        // Check if user is suspended and fetch role
        if (user && db) {
          try {
            const userDocRef = doc(db, 'users', user.uid);
            const userDoc = await getDoc(userDocRef);
            
            if (userDoc.exists()) {
              const userData = userDoc.data();
              
              // If user is suspended, sign them out immediately
              if (userData.suspended === true) {
                console.warn('[Auth] Suspended user detected, signing out...');
                await firebaseSignOut(auth);
                setError('Your account has been suspended. Please contact support.');
                setUser(null);
                setUserRole(null);
                setLoading(false);
                return;
              }
              
              // Set user role
              setUserRole(userData.role || 'user');
            } else {
              // Default role if no Firestore doc
              setUserRole('user');
            }
          } catch (err) {
            console.error('[Auth] Error checking user data:', err);
            setUserRole('user'); // Default on error
          }
        } else {
          setUserRole(null);
        }
        
        setUser(user);
        setLoading(false);
        
        // Telemetry logging (dev only)
        if (process.env.NODE_ENV === 'development') {
          const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || 'unknown';
          console.log(
            '[Auth] live mode, project=',
            projectId,
            ', user=',
            user ? user.uid : 'none'
          );
        }
      }, (error) => {
        console.error('Auth state change error:', error);
        setError(error.message);
        setLoading(false);
      });

      return () => unsubscribe();
    } catch (error: any) {
      console.error('Auth initialization error:', error);
      setError(error.message);
      setLoading(false);
    }
  }, []);

  const registerEmailPassword = async (name: string, email: string, password: string) => {
    if (!auth) {
      throw new Error('Firebase authentication is not configured');
    }

    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    
    // Set display name if provided
    if (name && userCredential.user && !userCredential.user.displayName) {
      await updateProfile(userCredential.user, { displayName: name });
    }

    // Create Firestore user profile if db is available
    if (db && userCredential.user) {
      try {
        const userDocRef = doc(db, 'users', userCredential.user.uid);
        const userDoc = await getDoc(userDocRef);
        
        // Check if existing user is suspended
        if (userDoc.exists() && userDoc.data().suspended === true) {
          await firebaseSignOut(auth);
          throw new Error('Your account has been suspended. Please contact support.');
        }
        
        if (!userDoc.exists()) {
          await setDoc(userDocRef, {
            name: name || '',
            email: email,
            createdAt: serverTimestamp(),
            provider: 'password',
            uid: userCredential.user.uid,
            role: 'user', // Default role
          });
          console.log('[Auth] User profile created in Firestore');
        }
      } catch (error: any) {
        // If it's a suspension error, re-throw it
        if (error.message?.includes('suspended')) {
          throw error;
        }
        console.error('[Auth] Failed to create user profile:', error);
        // Don't throw - auth succeeded, profile creation is secondary
      }
    }
  };

  const loginEmailPassword = async (email: string, password: string) => {
    if (!auth) {
      throw new Error('Firebase authentication is not configured');
    }

    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    
    // Check if user is suspended
    if (db && userCredential.user) {
      const userDocRef = doc(db, 'users', userCredential.user.uid);
      const userDoc = await getDoc(userDocRef);
      
      if (userDoc.exists() && userDoc.data().suspended === true) {
        await firebaseSignOut(auth);
        throw new Error('Your account has been suspended. Please contact support.');
      }
    }
    
    return userCredential.user;
  };

  const loginWithGoogle = async () => {
    if (!auth) {
      throw new Error('Firebase authentication is not configured');
    }

    const provider = new GoogleAuthProvider();
    const result = await signInWithPopup(auth, provider);
    
    // Create Firestore user profile if db is available
    if (db && result.user) {
      try {
        const userDocRef = doc(db, 'users', result.user.uid);
        const userDoc = await getDoc(userDocRef);
        
        // Check if user is suspended
        if (userDoc.exists() && userDoc.data().suspended === true) {
          await firebaseSignOut(auth);
          throw new Error('Your account has been suspended. Please contact support.');
        }
        
        if (!userDoc.exists()) {
          await setDoc(userDocRef, {
            name: result.user.displayName || '',
            email: result.user.email || '',
            photoURL: result.user.photoURL || '',
            createdAt: serverTimestamp(),
            provider: 'google',
            uid: result.user.uid,
            role: 'user', // Default role
          });
          console.log('[Auth] Google user profile created in Firestore');
        }
      } catch (error: any) {
        // If it's a suspension error, re-throw it
        if (error.message?.includes('suspended')) {
          throw error;
        }
        console.error('[Auth] Failed to create Google user profile:', error);
        // Don't throw - auth succeeded, profile creation is secondary
      }
    }
    
    return result.user;
  };

  const sendPasswordlessLink = async (email: string) => {
    if (!auth) {
      throw new Error('Firebase authentication is not configured');
    }

    const actionCodeSettings = {
      // URL to redirect back to after email link is clicked
      url: `${window.location.origin}/auth/verify-email`,
      handleCodeInApp: true,
    };

    await sendSignInLinkToEmail(auth, email, actionCodeSettings);
    
    // Save email to localStorage for verification
    if (typeof window !== 'undefined') {
      window.localStorage.setItem('emailForSignIn', email);
    }
  };

  const completePasswordlessSignIn = async (email: string) => {
    if (!auth) {
      throw new Error('Firebase authentication is not configured');
    }

    // Verify this is a sign-in link
    if (!isSignInWithEmailLink(auth, window.location.href)) {
      throw new Error('Invalid sign-in link');
    }

    const userCredential = await signInWithEmailLink(auth, email, window.location.href);
    
    // Clear email from localStorage
    if (typeof window !== 'undefined') {
      window.localStorage.removeItem('emailForSignIn');
    }

    // Create Firestore user profile if db is available
    if (db && userCredential.user) {
      try {
        const userDocRef = doc(db, 'users', userCredential.user.uid);
        const userDoc = await getDoc(userDocRef);
        
        // Check if user is suspended
        if (userDoc.exists() && userDoc.data().suspended === true) {
          await firebaseSignOut(auth);
          throw new Error('Your account has been suspended. Please contact support.');
        }
        
        if (!userDoc.exists()) {
          await setDoc(userDocRef, {
            email: email,
            createdAt: serverTimestamp(),
            provider: 'email-link',
            uid: userCredential.user.uid,
            role: 'user', // Default role
          });
          console.log('[Auth] Passwordless user profile created in Firestore');
        }
      } catch (error: any) {
        // If it's a suspension error, re-throw it
        if (error.message?.includes('suspended')) {
          throw error;
        }
        console.error('[Auth] Failed to create user profile:', error);
      }
    }
  };

  const logout = async () => {
    if (!auth) {
      return;
    }

    await firebaseSignOut(auth);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        userRole,
        loading,
        error,
        registerEmailPassword,
        loginEmailPassword,
        loginWithGoogle,
        sendPasswordlessLink,
        completePasswordlessSignIn,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
