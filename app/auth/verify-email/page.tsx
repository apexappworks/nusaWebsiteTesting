'use client';

export const dynamic = 'force-dynamic';

import { useEffect, useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/lib/firebase/AuthProvider';
import { Loader2, CheckCircle, AlertCircle } from 'lucide-react';

export default function VerifyEmailPage() {
  return (
    <Suspense fallback={null}>
      <VerifyEmailInner />
    </Suspense>
  );
}

function VerifyEmailInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { completePasswordlessSignIn } = useAuth();
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
  const [error, setError] = useState('');
  const [email, setEmail] = useState('');
  const [needsEmail, setNeedsEmail] = useState(false);

  useEffect(() => {
    const verifyEmailLink = async () => {
      // Get email from localStorage
      let storedEmail = '';
      if (typeof window !== 'undefined') {
        storedEmail = window.localStorage.getItem('emailForSignIn') || '';
      }

      // If no stored email, ask user to enter it
      if (!storedEmail) {
        setNeedsEmail(true);
        setStatus('error');
        return;
      }

      try {
        await completePasswordlessSignIn(storedEmail);
        setStatus('success');
        
        // Redirect to dashboard after 2 seconds
        setTimeout(() => {
          router.push('/en/dashboard');
        }, 2000);
      } catch (err: any) {
        console.error('Email verification error:', err);
        setStatus('error');
        setError(err.message || 'Failed to verify email link. Please try again.');
      }
    };

    verifyEmailLink();
  }, [completePasswordlessSignIn, router]);

  const handleManualVerification = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus('loading');
    setError('');

    try {
      await completePasswordlessSignIn(email);
      setStatus('success');
      
      setTimeout(() => {
        router.push('/en/dashboard');
      }, 2000);
    } catch (err: any) {
      console.error('Manual verification error:', err);
      setStatus('error');
      setError(err.message || 'Failed to verify email. Please try again.');
    }
  };

  if (status === 'loading') {
    return (
      <div className="min-h-screen bg-bg flex items-center justify-center py-12 px-4">
        <div className="text-center">
          <Loader2 className="w-16 h-16 text-ocean animate-spin mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-text mb-2">Verifying your email...</h2>
          <p className="text-muted">Please wait while we sign you in</p>
        </div>
      </div>
    );
  }

  if (status === 'success') {
    return (
      <div className="min-h-screen bg-bg flex items-center justify-center py-12 px-4">
        <div className="max-w-md w-full bg-card border border-border rounded-2xl shadow-xl p-8 text-center">
          <div className="w-16 h-16 bg-green-100 dark:bg-green-900/20 rounded-full mx-auto mb-4 flex items-center justify-center">
            <CheckCircle className="text-green-600 dark:text-green-400" size={32} />
          </div>
          <h2 className="text-2xl font-bold text-text mb-2">Email verified!</h2>
          <p className="text-muted mb-4">You&apos;re being signed in...</p>
          <div className="flex items-center justify-center gap-2 text-sm text-muted">
            <Loader2 className="w-4 h-4 animate-spin" />
            <span>Redirecting to dashboard...</span>
          </div>
        </div>
      </div>
    );
  }

  // Error state
  return (
    <div className="min-h-screen bg-bg flex items-center justify-center py-12 px-4">
      <div className="max-w-md w-full bg-card border border-border rounded-2xl shadow-xl p-8">
        <div className="w-16 h-16 bg-red-100 dark:bg-red-900/20 rounded-full mx-auto mb-4 flex items-center justify-center">
          <AlertCircle className="text-red-600 dark:text-red-400" size={32} />
        </div>
        
        <h2 className="text-2xl font-bold text-text mb-2 text-center">
          {needsEmail ? 'Email Required' : 'Verification Failed'}
        </h2>
        
        {needsEmail ? (
          <>
            <p className="text-muted mb-6 text-center">
              Please enter the email address you used to request the sign-in link.
            </p>
            
            <form onSubmit={handleManualVerification} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-text mb-2">Email Address</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="your@email.com"
                  className="w-full px-4 py-3 bg-surface border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-ocean text-text"
                  required
                />
              </div>
              
              {error && (
                <div className="p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
                  <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
                </div>
              )}
              
              <button
                type="submit"
                className="w-full bg-gradient-nusa text-white py-3 rounded-lg font-semibold hover:opacity-90 transition-opacity"
              >
                Verify Email
              </button>
            </form>
          </>
        ) : (
          <>
            <p className="text-muted mb-4 text-center">{error}</p>
            <button
              onClick={() => router.push('/en/login-passwordless')}
              className="w-full bg-gradient-nusa text-white py-3 rounded-lg font-semibold hover:opacity-90 transition-opacity"
            >
              Try Again
            </button>
          </>
        )}
      </div>
    </div>
  );
}
