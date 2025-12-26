'use client';

import { useEffect } from 'react';
import { useTranslations } from 'next-intl';
import { AlertTriangle } from 'lucide-react';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const t = useTranslations('common');

  useEffect(() => {
    console.error('Error boundary caught:', error);
  }, [error]);

  return (
    <div className="min-h-screen bg-bg flex items-center justify-center px-4">
      <div className="max-w-md w-full bg-card border border-border rounded-xl shadow-lg p-8 text-center">
        <div className="inline-flex items-center justify-center w-16 h-16 bg-red-100 dark:bg-red-900/20 rounded-full mb-4">
          <AlertTriangle className="text-red-600 dark:text-red-400" size={32} />
        </div>
        
        <h1 className="text-2xl font-bold text-text mb-2">
          {t('errorTitle') || 'Something went wrong'}
        </h1>
        
        <p className="text-muted mb-6">
          {t('errorMessage') || 'An unexpected error occurred. Please try again.'}
        </p>

        {error.digest && (
          <p className="text-xs text-muted mb-4">
            Error ID: {error.digest}
          </p>
        )}

        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <button
            onClick={reset}
            className="px-6 py-3 bg-gradient-nusa text-white rounded-lg font-semibold hover:opacity-90 transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ocean focus-visible:ring-offset-2 focus-visible:ring-offset-card"
          >
            {t('tryAgain') || 'Try Again'}
          </button>
          
          <a
            href="/"
            className="px-6 py-3 bg-surface border border-border text-text rounded-lg font-semibold hover:bg-hover transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ocean focus-visible:ring-offset-2 focus-visible:ring-offset-card"
          >
            {t('goHome') || 'Go Home'}
          </a>
        </div>
      </div>
    </div>
  );
}
