'use client';

import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useLocale } from 'next-intl';
import { Link } from '@/lib/i18n/routing';
import { Mail, Lock, AlertCircle } from 'lucide-react';
import Image from 'next/image';
import { useAuth } from '@/lib/firebase/AuthProvider';
import { isFirebaseConfigured } from '@/config/config';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '@/config/config';

export default function LoginPage() {
  const t = useTranslations('auth');
  const router = useRouter();
  const locale = useLocale();
  const searchParams = useSearchParams();
  const { user, loginEmailPassword, loginWithGoogle } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Helper function to get redirect path based on user role
  const getRedirectPath = async (userId: string): Promise<string> => {
    const redirect = searchParams.get('redirect');
    if (redirect) return redirect;

    // Check user role from Firestore
    if (db) {
      try {
        const userDoc = await getDoc(doc(db, 'users', userId));
        if (userDoc.exists()) {
          const role = userDoc.data().role;
          // Admin routes are outside locale folder
          if (role === 'admin') return '/admin/dashboard';
          if (role === 'provider') return `/${locale}/provider/dashboard`;
        }
      } catch (err) {
        console.error('Error fetching user role:', err);
      }
    }
    return `/${locale}/dashboard`;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const userCredential = await loginEmailPassword(email, password);
      // Clear form on success
      setEmail('');
      setPassword('');
      
      // Redirect based on user role
      const redirectPath = await getRedirectPath(userCredential?.uid || '');
      router.push(redirectPath);
    } catch (err: any) {
      console.error('Login error:', err);
      if (err.code === 'auth/invalid-credential' || err.code === 'auth/wrong-password') {
        setError(t('invalidCredentials') || 'Invalid email or password');
      } else if (err.code === 'auth/user-not-found') {
        setError(t('userNotFound') || 'No account found with this email');
      } else if (err.code === 'auth/too-many-requests') {
        setError(t('tooManyAttempts') || 'Too many failed attempts. Please try again later.');
      } else {
        setError(t('loginError') || 'Login failed. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setError('');
    setLoading(true);

    try {
      const user = await loginWithGoogle();
      
      // Redirect based on user role
      const redirectPath = await getRedirectPath(user?.uid || '');
      router.push(redirectPath);
    } catch (err: any) {
      console.error('Google login error:', err);
      setError(t('googleLoginError') || 'Google sign-in failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-bg flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full">
        <div className="bg-card border border-border rounded-2xl shadow-xl p-8">
          <div className="text-center mb-8">
            <div className="flex justify-center mb-4">
              <Image
                src="/assets/nusaweb new logo.png"
                alt="Nusa Ride Logo"
                width={240}
                height={96}
                className="h-16 w-auto"
              />
            </div>
            <h2 className="text-3xl font-bold text-text">{t('loginTitle')}</h2>
            <p className="text-muted mt-2">{t('loginSubtitle')}</p>
          </div>

          {error && (
            <div className="mb-4 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg flex items-start gap-2">
              <AlertCircle className="text-red-600 dark:text-red-400 flex-shrink-0 mt-0.5" size={20} />
              <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-semibold text-text mb-2">{t('email')}</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" size={20} />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 bg-surface border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-ocean text-text"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-text mb-2">{t('password')}</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" size={20} />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 bg-surface border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-ocean text-text"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-nusa text-white py-3 rounded-lg font-semibold hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ocean focus-visible:ring-offset-2 focus-visible:ring-offset-card"
            >
              {loading ? (t('loggingIn') || 'Logging in...') : t('loginButton')}
            </button>
          </form>

          {isFirebaseConfigured && (
            <>
              <div className="relative my-6">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-border"></div>
                </div>
                <div className="relative flex justify-center text-sm">
                  <span className="px-2 bg-card text-muted">{t('orContinueWith') || 'Or continue with'}</span>
                </div>
              </div>

              <button
                type="button"
                onClick={handleGoogleLogin}
                disabled={loading}
                className="w-full flex items-center justify-center gap-3 bg-surface border border-border text-text py-3 rounded-lg font-semibold hover:bg-hover transition-colors disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ocean focus-visible:ring-offset-2 focus-visible:ring-offset-card"
              >
                <svg className="w-5 h-5" viewBox="0 0 24 24">
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                </svg>
                {t('googleSignIn') || 'Sign in with Google'}
              </button>
            </>
          )}

          <div className="mt-6 text-center space-y-3">
            <p className="text-sm text-muted">
              <Link 
                href="/login-passwordless" 
                className="text-ocean hover:text-turquoise font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ocean rounded px-1"
              >
                {t('signInPasswordless') || 'Sign in without password'}
              </Link>
            </p>
            
            <p className="text-sm text-muted">
              {t('noAccount')}{' '}
              <Link href="/register" className="text-ocean hover:text-turquoise font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ocean rounded px-1">
                {t('signUp')}
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
