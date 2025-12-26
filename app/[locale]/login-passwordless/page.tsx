'use client';

import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useLocale } from 'next-intl';
import { Link } from '@/lib/i18n/routing';
import { Mail, AlertCircle, CheckCircle } from 'lucide-react';
import Image from 'next/image';
import { useAuth } from '@/lib/firebase/AuthProvider';

export default function PasswordlessLoginPage() {
  const t = useTranslations('auth');
  const router = useRouter();
  const locale = useLocale();
  const { sendPasswordlessLink } = useAuth();
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess(false);

    // Client-side validation
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError(t('invalidEmail') || 'Please enter a valid email address.');
      return;
    }

    setLoading(true);

    try {
      await sendPasswordlessLink(email);
      setSuccess(true);
      setEmail('');
    } catch (err: any) {
      console.error('Passwordless login error:', err);
      
      if (err.code === 'auth/invalid-email') {
        setError(t('invalidEmail') || 'Please enter a valid email address.');
      } else if (err.code === 'auth/network-request-failed') {
        setError(t('networkError') || 'Network error. Check your connection and try again.');
      } else {
        setError(err.message || 'Failed to send sign-in link. Please try again.');
      }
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
            <h2 className="text-3xl font-bold text-text">
              {t('passwordlessTitle') || 'Passwordless Sign In'}
            </h2>
            <p className="text-muted mt-2">
              {t('passwordlessSubtitle') || 'We\'ll send you a magic link to sign in'}
            </p>
          </div>

          {success && (
            <div className="mb-6 p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg flex items-start gap-3">
              <CheckCircle className="text-green-600 dark:text-green-400 flex-shrink-0 mt-0.5" size={20} />
              <div>
                <p className="text-sm font-semibold text-green-800 dark:text-green-300">
                  {t('emailLinkSent') || 'Check your email!'}
                </p>
                <p className="text-sm text-green-700 dark:text-green-400 mt-1">
                  {t('emailLinkSentDesc') || 'We sent you a sign-in link. Click the link in your email to continue.'}
                </p>
              </div>
            </div>
          )}

          {error && (
            <div className="mb-4 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg flex items-start gap-2">
              <AlertCircle className="text-red-600 dark:text-red-400 flex-shrink-0 mt-0.5" size={20} />
              <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-semibold text-text mb-2">
                {t('email')}
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" size={20} />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="your@email.com"
                  className="w-full pl-10 pr-4 py-3 bg-surface border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-ocean text-text"
                  required
                  disabled={loading || success}
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading || success}
              className="w-full bg-gradient-nusa text-white py-3 rounded-lg font-semibold hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ocean focus-visible:ring-offset-2 focus-visible:ring-offset-card"
            >
              {loading 
                ? (t('sendingLink') || 'Sending link...') 
                : success 
                ? (t('linkSent') || 'Link sent!') 
                : (t('sendMagicLink') || 'Send magic link')}
            </button>
          </form>

          <div className="mt-6 text-center space-y-3">
            <p className="text-sm text-muted">
              {t('preferPassword') || 'Prefer using a password?'}{' '}
              <Link 
                href="/login" 
                className="text-ocean hover:text-turquoise font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ocean rounded px-1"
              >
                {t('signInWithPassword') || 'Sign in with password'}
              </Link>
            </p>
            
            <p className="text-sm text-muted">
              {t('noAccount')}{' '}
              <Link 
                href="/register" 
                className="text-ocean hover:text-turquoise font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ocean rounded px-1"
              >
                {t('createAccount') || 'Create account'}
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
